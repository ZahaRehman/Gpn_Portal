import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface FieldUpdate {
  field_path: string;
  xml_tag: string;
  new_value: string;
}

interface RequestBody {
  listingId: string;
  fieldUpdates?: FieldUpdate[];
  submitForApproval?: boolean;
}

// Helper: escape text so it can be safely inserted into XML text nodes
function escapeXmlText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Helper function to update XML content at a specific tag path
function updateXmlValue(xmlContent: string, xmlTag: string, newValue: string): string {
  // IMPORTANT: most fields are simple XML text nodes; escape to prevent breaking the XML tree
  const safeValue = escapeXmlText(newValue);

  // Handle array notation like "agents.agent[0].first-name" or "property-images.image[2].image-path"
  const arrayMatch = xmlTag.match(/^(.+?)\[(\d+)\]\.(.+)$/);
  
  if (arrayMatch) {
    // Array-based path like "agents.agent[0].first-name"
    const parentPath = arrayMatch[1]; // "agents.agent"
    const index = parseInt(arrayMatch[2], 10);
    const childTag = arrayMatch[3]; // "first-name"
    
    // Get the parent tag name (last part before the index)
    const parentParts = parentPath.split('.');
    const containerTag = parentParts[parentParts.length - 1]; // "agent" or "image"
    
    // Find all instances of the container tag and update the nth one
    let currentIndex = 0;
    let found = false;
    
    // Build regex to find the container tags
    const containerRegex = new RegExp(`(<${containerTag}[^>]*>)([\\s\\S]*?)(<\\/${containerTag}>)`, 'g');
    
    return xmlContent.replace(containerRegex, (match, openTag, content, closeTag) => {
      if (currentIndex === index && !found) {
        found = true;
        // Now update the child tag within this container
        const childRegex = new RegExp(`(<${childTag}[^>]*>)([\\s\\S]*?)(<\\/${childTag}>)`);
        const updatedContent = content.replace(childRegex, `$1${safeValue}$3`);
        return `${openTag}${updatedContent}${closeTag}`;
      }
      currentIndex++;
      return match;
    });
  }
  
  // Handle paths like "sale-data.price.price" or "property-address.city"
  const tagParts = xmlTag.split('.');
  
  // If the last part is __text, remove it
  if (tagParts[tagParts.length - 1] === '__text') {
    tagParts.pop();
  }
  
  const targetTag = tagParts[tagParts.length - 1];
  
  // For nested paths, we need to find the right context
  if (tagParts.length > 1) {
    // Build a more specific search by looking within parent context
    const parentTags = tagParts.slice(0, -1);
    
    // Try to find the nested structure
    let found = false;
    let result = xmlContent;
    
    // Build regex to find parent container
    const parentTag = parentTags[parentTags.length - 1];
    const parentRegex = new RegExp(`(<${parentTag}[^>]*>)([\\s\\S]*?)(<\\/${parentTag}>)`, 'g');
    
    result = xmlContent.replace(parentRegex, (match, openParent, parentContent, closeParent) => {
      if (!found) {
        // Look for the target tag within this parent
        const targetWithAttrRegex = new RegExp(`(<${targetTag}\\s+[^>]*>)([\\s\\S]*?)(<\\/${targetTag}>)`);
        const targetSimpleRegex = new RegExp(`(<${targetTag}>)([\\s\\S]*?)(<\\/${targetTag}>)`);
        
        if (targetWithAttrRegex.test(parentContent)) {
          found = true;
          const updatedContent = parentContent.replace(targetWithAttrRegex, `$1${safeValue}$3`);
          return `${openParent}${updatedContent}${closeParent}`;
        } else if (targetSimpleRegex.test(parentContent)) {
          found = true;
          const updatedContent = parentContent.replace(targetSimpleRegex, `$1${safeValue}$3`);
          return `${openParent}${updatedContent}${closeParent}`;
        }
      }
      return match;
    });
    
  if (found) {
      console.log(`Updated nested tag ${targetTag} within ${parentTag}`);
      return result;
    }
  }
  
  // Fallback: simple tag replacement
  let found = false;
  
  // First try to match tags with attributes (more specific)
  // Use [\s\S]*? to match any content including HTML tags
  const tagWithAttrRegex = new RegExp(
    `(<${targetTag}\\s+[^>]*>)([\\s\\S]*?)(</${targetTag}>)`,
    'g'
  );
  
  let result = xmlContent.replace(tagWithAttrRegex, (match, openTag, content, closeTag) => {
    if (!found) {
      found = true;
      console.log(`Matched tag with attributes: ${targetTag}`);
      return `${openTag}${safeValue}${closeTag}`;
    }
    return match;
  });
  
  // If no match with attributes, try without attributes
  if (!found) {
    // Use [\s\S]*? to match any content including HTML tags (for description fields)
    const simpleTagRegex = new RegExp(
      `(<${targetTag}>)([\\s\\S]*?)(</${targetTag}>)`,
      'g'
    );
    
    result = xmlContent.replace(simpleTagRegex, (match, openTag, content, closeTag) => {
      if (!found) {
        found = true;
        console.log(`Matched simple tag: ${targetTag}`);
        return `${openTag}${safeValue}${closeTag}`;
      }
      return match;
    });
  }
  
  if (!found) {
    console.log(`Warning: Could not find tag ${targetTag} to update`);
  }
  
  return result;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user is authenticated and is admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('User email:', user.email);

    // Check if user is admin
    const { data: adminUser, error: adminError } = await supabase
      .from('admin_users')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (adminError || !adminUser || !['gpn_admin', 'gpn_super_admin'].includes(adminUser.role)) {
      return new Response(JSON.stringify({ error: 'Not authorized as admin' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body: RequestBody = await req.json();
    const { listingId, fieldUpdates, submitForApproval } = body;

    if (!listingId) {
      return new Response(JSON.stringify({ error: 'listingId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Processing listing ${listingId}, submitForApproval: ${submitForApproval}`);

    // Handle "Submit for Approval" action - only update status
    if (submitForApproval) {
      const { error: updateError } = await supabase
        .from('listings')
        .update({
          sanity_check_status: 'PASS',
          transformation_status: 'pending',
          needs_rea_resubmission: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', listingId);

      if (updateError) {
        console.error('Failed to submit for approval:', updateError);
        return new Response(JSON.stringify({ error: 'Failed to submit for approval', details: updateError.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      console.log(`Listing ${listingId} submitted for approval`);
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Listing submitted for approval',
        listingId 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Handle field updates - only update formatted_content, no status changes
    if (!fieldUpdates || fieldUpdates.length === 0) {
      return new Response(JSON.stringify({ error: 'fieldUpdates are required for content updates' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Updating listing ${listingId} with ${fieldUpdates.length} field updates`);

    // Fetch the current listing
    const { data: listing, error: fetchError } = await supabase
      .from('listings')
      .select('formatted_content')
      .eq('id', listingId)
      .single();

    if (fetchError || !listing) {
      console.error('Failed to fetch listing:', fetchError);
      return new Response(JSON.stringify({ error: 'Listing not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let updatedContent = listing.formatted_content || '';

    // Apply each field update
    for (const update of fieldUpdates) {
      console.log(`Updating field: ${update.xml_tag} to value: ${update.new_value.substring(0, 50)}...`);
      updatedContent = updateXmlValue(updatedContent, update.xml_tag, update.new_value);
    }

    // Update only the formatted_content - no status changes
    const { error: updateError } = await supabase
      .from('listings')
      .update({
        formatted_content: updatedContent,
        updated_at: new Date().toISOString()
      })
      .eq('id', listingId);

    if (updateError) {
      console.error('Failed to update listing:', updateError);
      return new Response(JSON.stringify({ error: 'Failed to update listing', details: updateError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Successfully updated formatted_content for listing ${listingId}`);

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Listing content updated',
      listingId 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error', details: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
