import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Json } from "@/integrations/supabase/types";

// Define a type for the file_path JSON structure
interface FilePathData {
  path: string;
  url: string;
  expiresAt: string;
  fileName: string;
  originalName: string;
  uploadDate: string;
}

// Check if user is verified before allowing uploads
export const checkUserVerificationStatus = async (): Promise<boolean> => {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      console.log("No authenticated user found");
      return false;
    }

    // Query the agency_users table directly to check verification status
    const { data, error } = await supabase.from("agency_users").select("*").eq("email", user.email).single();

    if (error) {
      console.error("Verification check error:", error.message);

      // If not found by ID, try email as fallback
      if (user.email) {
        const { data: emailData, error: emailError } = await supabase
          .from("agency_users")
          .select("status")
          .eq("email", user.email)
          .single();

        if (emailError || !emailData) {
          console.error("Email fallback verification check failed:", emailError?.message);
          return false;
        }

        console.log("Verification status by email:", emailData.status);
        return emailData.status === "verified";
      }

      return false;
    }

    console.log("Verification status:", data?.status);
    return data?.status === "verified";
  } catch (error) {
    console.error("Verification check error:", error);
    return false;
  }
};

// Helper function to get user profile from Supabase
export const getUserProfile = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("User not authenticated");
  }
  // First try to get user by id
  // const { data: profileById, error: errorById } = await supabase
  //   .from('agency_users')
  //   .select('*')
  //   .eq('id', user.id)
  //   .single();

  // if (profileById) {
  //   return profileById;
  // }

  // If not found by ID, try by email
  const { data: profileByEmail, error: errorByEmail } = await supabase
    .from("agency_users")
    .select("*")
    .eq("email", user.email)
    .single();

  // if (errorByEmail || !profileByEmail) {
  //   console.error('Error fetching user profile:', errorByEmail?.message);
  //   throw new Error('Could not find user profile');
  // }
  return { id: user.id, userId: profileByEmail.id };

  // return profileByEmail;
};

export const uploadUserDocument = async (file: File, documentType: "id" | "license") => {
  const userId = (await supabase.auth.getUser()).data.user?.id;
  if (!userId) {
    throw new Error("User not authenticated");
  }

  // We're removing the verification check for license uploads
  // The check now only applies to document types other than 'id' and 'license'
  // No verification check for any user document uploads during onboarding

  const today = new Date();

  const fileName = `${documentType}_${Date.now()}_${file.name.replace(/\s+/g, "_").replace(/[^\w.-]/g, "")}`;
  const filePath = `${userId}/onboarding/${fileName}`;

  // Upload the file to storage
  const { data, error } = await supabase.storage.from("user_documents").upload(filePath, file, {
    cacheControl: "157680000", // 5 years cache control in seconds (60*60*24*365*5)
    upsert: false,
  });

  if (error) {
    console.error("Upload error:", error.message);
    throw error;
  }

  // Generate a URL that's valid for 5 years (in seconds)
  // 5 years = 157680000 seconds (5*365*24*60*60)
  const fiveYearsInSeconds = 157680000;

  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from("user_documents")
    .createSignedUrl(filePath, fiveYearsInSeconds);

  if (signedUrlError) {
    console.error("Signed URL error:", signedUrlError.message);
    throw signedUrlError;
  }

  return {
    path: data.path,
    signedUrl: signedUrlData?.signedUrl || "",
    expiresAt: new Date(Date.now() + fiveYearsInSeconds * 1000).toISOString(),
  };
};

export const uploadListingDocument = async (file: File, listingId: string) => {
  // First verify the user is authorized for uploads
  const isVerified = await checkUserVerificationStatus();
  if (!isVerified) {
    toast.error("Your account must be verified to upload listing documents");
    throw new Error("User not verified");
  }

  const userId = (await supabase.auth.getUser()).data.user?.id;
  if (!userId) {
    throw new Error("User not authenticated");
  }

  const today = new Date();
  const dateFolder = today.toISOString().split("T")[0]; // YYYY-MM-DD format
  const fileName = `${Date.now()}_${file.name}`;
  const filePath = `${userId}/listings/${dateFolder}/${fileName}`;

  const { data, error } = await supabase.storage.from("user_documents").upload(filePath, file, {
    cacheControl: "157680000", // 5 years cache control in seconds
    upsert: false,
  });

  if (error) {
    console.error("Upload error:", error.message);
    throw error;
  }

  // Get signed URL with a 5 year expiry time
  const fiveYearsInSeconds = 157680000; // 5 years in seconds
  const { data: signedUrlData, error: signedUrlError } = await supabase.storage
    .from("user_documents")
    .createSignedUrl(filePath, fiveYearsInSeconds);

  if (signedUrlError) {
    console.error("Signed URL error:", signedUrlError.message);
    throw signedUrlError;
  }

  return {
    path: data.path,
    url: signedUrlData?.signedUrl || "",
    expiresAt: new Date(Date.now() + fiveYearsInSeconds * 1000).toISOString(),
  };
};

export const uploadPropertyXmlFile = async (file: File) => {
  // First, validate that the file is an XML file by checking MIME type
  if (!file.name.endsWith(".xml") && file.type !== "text/xml" && file.type !== "application/xml") {
    toast.error("Please upload XML files only");
    throw new Error("Invalid file type. Only XML files are accepted.");
  }

  // Get user data first to ensure we're authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    toast.error("You must be logged in to upload files");
    throw new Error("User not authenticated");
  }

  try {
    // Check if user is verified first - the RLS policy requires this
    const isVerified = await checkUserVerificationStatus();
    if (!isVerified) {
      toast.error("Your account must be verified to upload property XML files");
      throw new Error("User not verified");
    }

    // Get agency ID using the email - this aligns with our new RLS policy
    const profile = await getUserProfile();
    const agencyId = profile.userId;

    console.log("User authenticated with ID:", agencyId);

    // Create folder structure: userId/listings/YYYY-MM-DD/
    const today = new Date();
    const dateFolder = today.toISOString().split("T")[0]; // YYYY-MM-DD format
    const fileName = `${Date.now()}_${file.name}`;
    // const filePath = `testing/abc.xml`;

    const filePath = `${profile.id}/listings/${dateFolder}/${fileName}`;

    // Upload the file to storage
    const { data, error } = await supabase.storage.from("user_documents").upload(filePath, file, {
      cacheControl: "126144000", // 4 years cache control in seconds (4*365*24*60*60)
      upsert: false,
      // contentType: file.type || 'text/xml' // Ensure proper content type
    });

    if (error) {
      console.error("Upload error:", error.message);
      throw error;
    }

    // Generate a URL that's valid for 4 years (in seconds)
    // 4 years = 126144000 seconds (4*365*24*60*60)
    const fourYearsInSeconds = 126144000;

    const { data: signedUrlData, error: signedUrlError } = await supabase.storage
      .from("user_documents")
      .createSignedUrl(filePath, fourYearsInSeconds);

    if (signedUrlError) {
      console.error("Signed URL error:", signedUrlError.message);
      throw signedUrlError;
    }

    // Create the file path data object with the proper structure
    const filePathData: FilePathData = {
      path: data.path,
      url: signedUrlData?.signedUrl || "",
      expiresAt: new Date(Date.now() + fourYearsInSeconds * 1000).toISOString(),
      fileName: fileName,
      originalName: file.name,
      uploadDate: today.toISOString(),
    };

    console.log("Inserting upload session with agency id:", agencyId);
    console.log("File path data:", filePathData);

    // Convert FilePathData to Json explicitly to fix the type error
    const filePathJson: Json = filePathData as unknown as Json;

    // Insert the record using the agency ID (not auth.uid())
    const { data: sessionData, error: sessionError } = await supabase
      .from("agency_product_uploadsession")
      .insert({
        agency_id: agencyId, // Use agency ID from profile instead of auth.uid()
        file_path: filePathJson,
        upload_method: "manual",
      })
      .select();

    if (sessionError) {
      console.error("Session error:", sessionError.message);
      console.error("Session insertion failed with data:", { agency_id: agencyId, file_path: filePathJson });

      // Add detailed error logging for RLS violations
      if (sessionError.message.includes("violates row-level security policy")) {
        console.error("RLS Policy Violation: User may not be verified or email mismatch");
        // Check verification status again and log it
        const verificationStatus = await checkUserVerificationStatus();
        console.log("Verification status check:", verificationStatus);
      }

      throw sessionError;
    }

    // Send upload confirmation email (non-blocking)
    try {
      await supabase.functions.invoke("send-upload-confirmation", {
        body: {
          fileName: file.name,
          uploadDate: today.toISOString(),
          sessionId: sessionData?.[0]?.id,
        },
      });
      console.log("Upload confirmation email sent");
    } catch (emailError) {
      // Log the error but don't fail the upload
      console.error("Failed to send upload confirmation email:", emailError);
    }

    return {
      path: data.path,
      url: signedUrlData?.signedUrl || "",
      expiresAt: new Date(Date.now() + fourYearsInSeconds * 1000).toISOString(),
      sessionId: sessionData?.[0]?.id,
    };
  } catch (error) {
    console.error("Upload process error:", error);
    throw error;
  }
};

// Delete an uploaded file
export const deleteUploadFile = async (sessionId: string) => {
  try {
    const { data, error } = await supabase.functions.invoke("delete-upload-file", {
      body: { sessionId },
    });

    if (error) {
      console.error("Error deleting file:", error);
      throw error;
    }

    if (data?.error) {
      throw new Error(data.error);
    }

    return data;
  } catch (error) {
    console.error("Delete file error:", error);
    throw error;
  }
};
