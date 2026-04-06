import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Create Supabase client with service role for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Create client for user authentication
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    // Verify user authentication
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get request body
    const { sessionId } = await req.json();

    if (!sessionId) {
      return new Response(
        JSON.stringify({ error: 'Session ID is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Get user's agency_id
    const { data: userData, error: userError } = await supabaseAdmin
      .from('agency_users')
      .select('id')
      .eq('email', user.email)
      .maybeSingle();

    if (userError || !userData) {
      return new Response(
        JSON.stringify({ error: 'User profile not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const agencyId = userData.id;

    // Fetch upload session
    const { data: session, error: sessionError } = await supabaseAdmin
      .from('agency_product_uploadsession')
      .select('*')
      .eq('id', sessionId)
      .single();

    if (sessionError || !session) {
      return new Response(
        JSON.stringify({ error: 'Upload session not found' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Verify ownership
    if (session.agency_id !== agencyId) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized: You do not own this upload session' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Check status - only allow deletion if pending or null
    if (session.status && session.status !== 'pending') {
      return new Response(
        JSON.stringify({ 
          error: `Cannot delete file with status '${session.status}'. Only files with 'pending' or no status can be deleted.` 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Extract file path and upload method
    const filePath = session.file_path as any;
    const uploadMethod = session.upload_method;

    let storageDeleteSuccess = true;
    let storageError = null;

    // Delete from appropriate storage
    if (uploadMethod === 'manual') {
      // Delete from Supabase storage
      const storagePath = filePath?.path;
      if (storagePath) {
        const { error: storageDeleteError } = await supabaseAdmin.storage
          .from('user_documents')
          .remove([storagePath]);

        if (storageDeleteError) {
          console.error('Error deleting from storage:', storageDeleteError);
          storageDeleteSuccess = false;
          storageError = storageDeleteError.message;
          // Continue with DB deletion even if storage deletion fails
        } else {
          console.log(`Successfully deleted file from storage: ${storagePath}`);
        }
      }
    } else if (uploadMethod === 'sftp') {
      // Delete from SFTP server via API
      const sftpApiUrl = Deno.env.get('SFTP_API_URL');
      const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

      if (!sftpApiUrl || !supabaseServiceRoleKey) {
        console.error('SFTP API not configured - missing SFTP_API_URL or SUPABASE_SERVICE_ROLE_KEY');
        storageDeleteSuccess = false;
        storageError = 'SFTP API not configured';
      } else {
        // Get SFTP username for the agency
        const { data: sftpData, error: sftpError } = await supabaseAdmin
          .from('sftp_users')
          .select('name')
          .eq('agency_id', agencyId)
          .maybeSingle();

        if (sftpError || !sftpData) {
          console.error('SFTP user not found for agency');
          storageDeleteSuccess = false;
          storageError = 'SFTP user not found';
        } else {
          const filename = filePath?.originalName || filePath?.fileName;
          if (!filename) {
            console.error('Filename not found in file_path');
            storageDeleteSuccess = false;
            storageError = 'Filename not found';
          } else {
            try {
              const deleteResponse = await fetch(`${sftpApiUrl}/delete_file`, {
                method: 'DELETE',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${supabaseServiceRoleKey}`
                },
                body: JSON.stringify({
                  username: sftpData.name,
                  filename: filename
                })
              });

              if (!deleteResponse.ok) {
                const errorData = await deleteResponse.json();
                console.error('SFTP API error:', errorData);
                storageDeleteSuccess = false;
                storageError = errorData.detail || 'Failed to delete from SFTP';
                // Don't delete DB record if SFTP deletion fails
                return new Response(
                  JSON.stringify({ 
                    error: `Failed to delete file from SFTP server: ${storageError}` 
                  }),
                  { 
                    status: 500, 
                    headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                  }
                );
              } else {
                console.log(`Successfully deleted file from SFTP: ${filename}`);
              }
            } catch (fetchError) {
              console.error('Error calling SFTP API:', fetchError);
              storageDeleteSuccess = false;
              storageError = fetchError.message;
              // Don't delete DB record if SFTP deletion fails
              return new Response(
                JSON.stringify({ 
                  error: `Failed to delete file from SFTP server: ${storageError}` 
                }),
                { 
                  status: 500, 
                  headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
                }
              );
            }
          }
        }
      }
    }

    // Delete database record
    const { error: deleteError } = await supabaseAdmin
      .from('agency_product_uploadsession')
      .delete()
      .eq('id', sessionId);

    if (deleteError) {
      console.error('Error deleting database record:', deleteError);
      return new Response(
        JSON.stringify({ error: 'Failed to delete database record' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Return success response
    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'File deleted successfully',
        storageDeleted: storageDeleteSuccess,
        storageWarning: storageError ? `Storage deletion warning: ${storageError}` : null
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in delete-upload-file:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
