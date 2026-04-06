import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { File, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteUploadFile } from "@/utils/uploadHelpers";
import { useToast } from "@/components/ui/use-toast";

interface FilePathData {
  path?: string;
  url?: string;
  expiresAt?: string;
  fileName?: string;
  originalName?: string;
  uploadDate?: string;
}

interface UploadSession {
  id: string;
  file_path: any;
  created_at: string;
  status: string | null;
  upload_method: string;
  action: string | null;
}

interface UploadHistoryTableProps {
  sessions: UploadSession[];
  isLoading?: boolean;
  emptyMessage?: string;
}

const ITEMS_PER_PAGE = 10;

// Helper function to safely extract file path data
const getFilePathData = (filePathJson: any): FilePathData => {
  if (!filePathJson) return {};

  if (typeof filePathJson === "object") {
    return filePathJson as FilePathData;
  }

  if (typeof filePathJson === "string") {
    try {
      return JSON.parse(filePathJson) as FilePathData;
    } catch (e) {
      console.error("Invalid JSON in file_path:", e);
      return {};
    }
  }

  return {};
};

// Helper function to get status badge variant
const getStatusVariant = (status: string | null) => {
  switch (status) {
    case "processed":
      return "processed" as const;
    case "pending":
      return "pending" as const;
    case "rejected":
      return "rejected" as const;
    case "skipped":
      return "not_processed" as const;
    default:
      return "pending" as const;
  }
};

// Check if file can be deleted (only pending or null status)
const canDeleteFile = (status: string | null) => {
  return !status || status === "pending";
};

// Format timestamp for display
const formatDate = (timestamp: string) => {
  const date = new Date(timestamp);
  return date.toLocaleDateString() + " " + date.toLocaleTimeString();
};

export function UploadHistoryTable({ sessions, isLoading, emptyMessage = "No files uploaded yet" }: UploadHistoryTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [fileToDelete, setFileToDelete] = useState<{ id: string; name: string } | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      return await deleteUploadFile(sessionId);
    },
    onSuccess: () => {
      toast({
        title: "File Deleted",
        description: "The file has been successfully deleted.",
        variant: "default",
      });
      setFileToDelete(null);
      queryClient.invalidateQueries({ queryKey: ["uploadSessions"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete the file. Please try again.",
        variant: "destructive",
      });
      setFileToDelete(null);
    },
  });

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;
    deleteFileMutation.mutate(fileToDelete.id);
  };

  const totalPages = Math.ceil(sessions.length / ITEMS_PER_PAGE);
  const paginatedSessions = sessions.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <>
      <div className="border rounded-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File Name</TableHead>
              <TableHead>Upload Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Message</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedSessions.length > 0 ? (
              paginatedSessions.map((session, index) => (
                <TableRow key={session.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <File className="h-4 w-4 text-muted-foreground" />
                    {getFilePathData(session.file_path).originalName ||
                      getFilePathData(session.file_path).fileName ||
                      `File #${(currentPage - 1) * ITEMS_PER_PAGE + index + 1}`}
                  </TableCell>
                  <TableCell>{formatDate(session.created_at)}</TableCell>
                  <TableCell>
                    <StatusBadge status={getStatusVariant(session.status)} />
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground">{session.action || "Upload"}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    {canDeleteFile(session.status) ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setFileToDelete({
                            id: session.id,
                            name:
                              getFilePathData(session.file_path).originalName ||
                              getFilePathData(session.file_path).fileName ||
                              "this file",
                          })
                        }
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        disabled={deleteFileMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {sessions.length > ITEMS_PER_PAGE && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
            {Math.min(currentPage * ITEMS_PER_PAGE, sessions.length)} of {sessions.length} entries
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!fileToDelete} onOpenChange={(open) => !open && setFileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete File</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{fileToDelete?.name}</strong>? This action cannot be undone and
              the file will be removed from both storage and the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteFileMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFile}
              disabled={deleteFileMutation.isPending}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleteFileMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
