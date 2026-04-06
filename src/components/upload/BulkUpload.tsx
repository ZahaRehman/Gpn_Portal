import { useState, useCallback, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/components/ui/use-toast";
import { Label } from "@/components/ui/label";
import { UploadSuccessDialog } from "./UploadSuccessDialog";
import { XmlUploadGuideDialog } from "./XmlUploadGuideDialog";
import { UploadHistoryTable } from "./UploadHistoryTable";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  HelpCircle,
  InfoIcon,
  Upload,
  XCircle,
} from "lucide-react";
import { uploadPropertyXmlFile, checkUserVerificationStatus } from "@/utils/uploadHelpers";
import { useDropzone } from "react-dropzone";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAgencyStatus } from "@/hooks/useAgencyStatus";
import { SftpCredentials } from "./SftpCredentials";


export function BulkUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: agencyStatus, isLoading: isLoadingStatus } = useAgencyStatus();
  const [showXmlGuideDialog, setShowXmlGuideDialog] = useState(false);

  // Check if the agency is verified
  const isVerified = agencyStatus?.status === "verified";
  const agencyId = agencyStatus?.id;

  // Show centered message if user is not verified
  useEffect(() => {
    if (agencyStatus && !isVerified && !isLoadingStatus) {
      setShowMessage(true);
      const timer = setTimeout(() => {
        setShowMessage(false);
      }, 3500); // Changed from 1000ms to 3500ms (3.5 seconds)

      return () => clearTimeout(timer);
    }
  }, [agencyStatus, isVerified, isLoadingStatus]);

  // Export frequency recommendation text
  const getExportRecommendationText = (frequency: string) => {
    switch (frequency) {
      case "daily":
        return "We recommend setting your system to export properties daily. Files should follow the REA XML format.";
      case "weekly":
        return "We recommend setting your system to export properties weekly. Files should follow the REA XML format.";
      case "monthly":
        return "We recommend setting your system to export properties monthly. Files should follow the REA XML format.";
      case "custom":
        return "We recommend setting your system to export properties on a schedule that works for you. Files should follow the REA XML format.";
      default:
        return "We recommend setting your system to export properties regularly. Files should follow the REA XML format.";
    }
  };

  // Fetch the user's upload sessions
  const { data: uploadSessions, isLoading } = useQuery({
    queryKey: ["uploadSessions", agencyId],
    queryFn: async () => {
      if (!agencyId) {
        console.error("No agency ID available");
        return [];
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        console.error("Not authenticated");
        return [];
      }

      console.log("Fetching upload sessions for agency:", agencyId);
      const { data, error } = await supabase
        .from("agency_product_uploadsession")
        .select("*")
        .eq("agency_id", agencyId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching upload sessions:", error);
        throw error;
      }

      console.log("Fetched upload sessions:", data);
      return data || [];
    },
    enabled: !!agencyId && !!isVerified,
    retry: 1,
  });

  // Filter sessions by upload method
  const manualSessions = useMemo(() => {
    if (!uploadSessions) return [];
    return uploadSessions.filter(
      (session) => !session.upload_method || session.upload_method.toLowerCase() === "manual"
    );
  }, [uploadSessions]);

  const sftpSessions = useMemo(() => {
    if (!uploadSessions) return [];
    return uploadSessions.filter(
      (session) => session.upload_method && session.upload_method.toLowerCase() === "sftp"
    );
  }, [uploadSessions]);

  // Handle file drop/select
  const onDrop = useCallback(
    async (acceptedFiles: File[], rejectedFiles: any[]) => {
      // Handle rejected files first
      if (rejectedFiles.length > 0) {
        toast({
          title: "Invalid File Type",
          description: "Please upload only XML files.",
          variant: "destructive",
        });
        return;
      }

      if (!isVerified) {
        toast({
          title: "Verification Required",
          description:
            "Your agency account must be verified before uploading files. Please complete the verification process.",
          variant: "destructive",
        });
        return;
      }

      if (!agencyId) {
        toast({
          title: "Profile Error",
          description: "Unable to find your agency profile. Please contact support.",
          variant: "destructive",
        });
        return;
      }

      if (acceptedFiles.length === 0) return;

      // Validate all XML files by checking extension and MIME type
      const invalidFiles = acceptedFiles.filter(
        (file) => !file.name.endsWith(".xml") || (file.type !== "text/xml" && file.type !== "application/xml"),
      );

      if (invalidFiles.length > 0) {
        toast({
          title: "Invalid Files",
          description: "Please upload only XML files.",
          variant: "destructive",
        });
        return;
      }

      setIsUploading(true);
      try {
        // Double check verification status before upload
        const verificationStatus = await checkUserVerificationStatus();
        if (!verificationStatus) {
          toast({
            title: "Verification Required",
            description:
              "Your account must be verified to upload files. The system has detected your status is not 'verified'.",
            variant: "destructive",
          });
          setIsUploading(false);
          return;
        }

        // Upload all files sequentially
        for (const file of acceptedFiles) {
          await uploadPropertyXmlFile(file);
        }

        setShowSuccessDialog(true);
        queryClient.invalidateQueries({ queryKey: ["uploadSessions"] });
      } catch (error) {
        console.error("Upload error:", error);
        toast({
          title: "Upload Failed",
          description: error instanceof Error ? error.message : "An unexpected error occurred during upload.",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
      }
    },
    [isVerified, agencyId, toast, queryClient],
  );

  // Custom drop handler that shows error for unverified users
  const handleDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[], event: any) => {
      // Always prevent default browser behavior
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      // If not verified, show error toast and don't process
      if (!isVerified) {
        toast({
          title: "Verification Required",
          description: "Your agency account is currently under verification. You can upload once you get verified.",
          variant: "destructive",
        });
        return;
      }

      // Otherwise, proceed with normal drop handling
      onDrop(acceptedFiles, rejectedFiles);
    },
    [isVerified, onDrop, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    accept: {
      "text/xml": [".xml"],
      "application/xml": [".xml"],
    },
    multiple: false,
    maxSize: 100 * 1024 * 1024, // 100MB in bytes
    // Don't disable dropzone - we handle verification in onDrop to prevent browser from opening file
    disabled: isUploading,
    noClick: !isVerified, // Prevent click when not verified
    preventDropOnDocument: true, // Prevent browser from opening file
  });

  // Prevent browser from opening files when dropped outside the dropzone
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    // Add listeners to document to prevent default file open behavior
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    return () => {
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, []);

  // Handle setting up SFTP connection
  const handleSetupSftp = () => {
    toast({
      title: "SFTP Setup",
      description: "Please contact support to set up your SFTP credentials.",
    });
  };

  // Handle browse files button click for unverified users
  const handleBrowseFilesClick = (event: React.MouseEvent) => {
    if (!isVerified) {
      event.preventDefault();
      toast({
        title: "Verification Required",
        description: "Your agency account is currently under verification. You can upload once you get verified.",
        variant: "destructive",
      });
    }
  };

  // Get the most recent upload session
  const latestSession = uploadSessions && uploadSessions.length > 0 ? uploadSessions[0] : null;

  return (
    <div className="space-y-8">
      {/* Upload Success Dialog */}
      <UploadSuccessDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog} />

      {/* Centered message overlay */}
      {showMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4 text-center">
            <p className="text-lg font-medium text-gray-900">
              Your account is currently under review. Please check back soon.
            </p>
          </div>
        </div>
      )}

      <Tabs defaultValue="manual" className="w-full">
        <TabsList className="mb-6 bg-muted/50 border border-border p-1 h-12">
          <TabsTrigger
            value="manual"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md px-6 py-2 text-sm font-medium transition-all"
          >
            Manual Upload
          </TabsTrigger>
          <TabsTrigger
            value="sftp"
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md px-6 py-2 text-sm font-medium transition-all"
          >
            SFTP Auto Feed
          </TabsTrigger>
        </TabsList>

        <TabsContent value="manual">
          <Card className="border-rea-snowgun-200">
            <CardHeader>
              <CardTitle>Upload XML Files</CardTitle>
              <CardDescription>
                Upload your property XML files for processing. Max file size: 100MB per file.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="border-amber-200 bg-amber-50 mb-4">
                <InfoIcon className="h-5 w-5 text-amber-600" />
                <AlertTitle className="text-amber-800 font-medium">Important</AlertTitle>
                <AlertDescription className="text-amber-700">
                  Your uploaded listings will replace your existing active listings. Make sure your XML files contain
                  all properties you want to be live.
                </AlertDescription>
                <div className="flex flex-wrap gap-3 mt-3">
                  <button
                    onClick={() => setShowXmlGuideDialog(true)}
                    className="inline-flex items-center gap-1.5 text-sm text-amber-700 hover:text-amber-900 underline underline-offset-2"
                  >
                    <InfoIcon className="h-4 w-4" />
                    How XML upload works
                  </button>
                  <a
                    href="/sample-listing.xml"
                    download="sample-listing.xml"
                    className="inline-flex items-center gap-1.5 text-sm text-amber-700 hover:text-amber-900 underline underline-offset-2"
                  >
                    <Download className="h-4 w-4" />
                    Download example XML (sample only)
                  </a>
                </div>
              </Alert>

              {/* XML Upload Guide Dialog */}
              <XmlUploadGuideDialog open={showXmlGuideDialog} onOpenChange={setShowXmlGuideDialog} />

              {isUploading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="w-16 h-16 rounded-full border-4 border-rea-red border-t-transparent animate-spin mb-4"></div>
                  <h3 className="text-lg font-medium text-rea-snowgun-700 mb-2">Uploading Files...</h3>
                  <p className="text-sm text-rea-snowgun-500">Please wait while we process your XML files</p>
                </div>
              ) : (
                <div
                  {...getRootProps()}
                  className={`border-2 ${
                    isDragActive ? "border-rea-red bg-rea-red/5" : "border-dashed border-rea-snowgun-200"
                  } rounded-lg p-8 text-center transition-colors`}
                >
                  <input {...getInputProps()} />

                  <div className="flex flex-col items-center justify-center">
                    <div
                      className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${isDragActive ? "bg-rea-red/10" : "bg-rea-snowgun-50"}`}
                    >
                      <Upload className={`h-8 w-8 ${isDragActive ? "text-rea-red" : "text-rea-snowgun-400"}`} />
                    </div>

                    <h3 className="text-lg font-medium text-rea-snowgun-700 mb-2">Drag & Drop XML Files Here</h3>

                    <p className="text-sm text-rea-snowgun-500 mb-4">or click to browse from your computer</p>

                    <Label
                      htmlFor="file-upload"
                      className={`bg-rea-red hover:bg-rea-red/90 text-white px-4 py-2 rounded-md inline-flex items-center gap-2 ${!isVerified ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                      onClick={handleBrowseFilesClick}
                    >
                      <Upload className="h-4 w-4" />
                      Browse Files
                    </Label>

                    <p className="mt-4 text-xs text-rea-snowgun-500">
                      Supported format: .XML only (max 100MB per file)
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Manual Upload History */}
          <Card className="mt-6 border-border bg-card">
            <CardHeader>
              <CardTitle>Manual Upload History</CardTitle>
              <CardDescription>View your manual file uploads and their processing status</CardDescription>
            </CardHeader>
            <CardContent>
              <UploadHistoryTable 
                sessions={manualSessions} 
                isLoading={isLoading}
                emptyMessage="No manual uploads yet"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sftp">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Auto Feed (SFTP Setup)</CardTitle>
              <CardDescription>
                Configure your property management system to automatically upload listings via SFTP.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="border-blue-200 bg-blue-50 mb-4">
                <InfoIcon className="h-5 w-5 text-blue-600" />
                <AlertTitle className="text-blue-800 font-medium">How to use SFTP</AlertTitle>
                <AlertDescription className="text-blue-700">
                  Using the SFTP details below, you can connect via any popular CRM or property management system.
                  Simply upload an <strong>.xml</strong> file to the <strong>/uploads</strong> folder and it will be
                  processed in the next cycle.
                </AlertDescription>
              </Alert>
              <SftpCredentials />
            </CardContent>
          </Card>

          {/* SFTP Upload History */}
          <Card className="mt-6 border-border bg-card">
            <CardHeader>
              <CardTitle>SFTP Upload History</CardTitle>
              <CardDescription>View your SFTP auto-feed uploads and their processing status</CardDescription>
            </CardHeader>
            <CardContent>
              <UploadHistoryTable 
                sessions={sftpSessions} 
                isLoading={isLoading}
                emptyMessage="No SFTP uploads yet"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="status">
          <Card className="border-rea-snowgun-200">
            <CardContent className="p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-1">Current Active File</h2>
                <p className="text-rea-snowgun-500">This is the current XML file being used for publishing</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm text-rea-snowgun-500 mb-1">Active File</h3>
                  <p className="text-xl font-semibold">properties_batch_0621.xml</p>
                </div>
                <div>
                  <h3 className="text-sm text-rea-snowgun-500 mb-1">Upload Date</h3>
                  <p className="text-xl font-semibold">21/6/2023, 3:30:45 pm</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm text-rea-snowgun-500 mb-1">Status</h3>
                  <div className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm">
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Success
                  </div>
                </div>
                <div>
                  <h3 className="text-sm text-rea-snowgun-500 mb-1">Properties</h3>
                  <p className="text-xl font-semibold">124</p>
                </div>
              </div>

              <div className="bg-rea-snowgun-50 p-6 rounded-lg">
                <h3 className="text-lg font-medium mb-4">Understanding Status Types</h3>

                <div className="space-y-5">
                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <Clock className="h-5 w-5 text-rea-snowgun-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-rea-snowgun-800">Pending</h4>
                      <p className="text-rea-snowgun-500">File has been received but not yet processed</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-rea-snowgun-800">Processing</h4>
                      <p className="text-rea-snowgun-500">
                        AI is performing data validation, transformation, and cleaning
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-rea-snowgun-800">Success</h4>
                      <p className="text-rea-snowgun-500">All properties successfully published</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <AlertTriangle className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-rea-snowgun-800">Partial Success</h4>
                      <p className="text-rea-snowgun-500">Some properties published, some failed or being retried</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="mt-0.5">
                      <XCircle className="h-5 w-5 text-red-500" />
                    </div>
                    <div>
                      <h4 className="font-medium text-rea-snowgun-800">Failed</h4>
                      <p className="text-rea-snowgun-500">
                        File could not be processed or all properties failed validation
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-rea-snowgun-500 text-sm">
                <HelpCircle className="h-4 w-4" />
                <p>The system always uses the most recently uploaded or auto-fed file for publishing</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
