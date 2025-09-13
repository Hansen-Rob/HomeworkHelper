import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, FileText, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Alert, AlertDescription } from "./ui/alert";

interface FileWithPreview extends File {
  preview?: string;
  id: string;
  uploadProgress?: number;
}

interface DocumentUploaderProps {
  onFilesChange?: (files: FileWithPreview[]) => void;
  maxFiles?: number;
  maxSize?: number; // in bytes
  acceptedFileTypes?: string[];
}

const DocumentUploader = ({
  onFilesChange = () => {},
  maxFiles = 5,
  maxSize = 10485760, // 10MB default
  acceptedFileTypes = [".pdf", ".doc", ".docx", ".xls", ".xlsx"],
}: DocumentUploaderProps) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (files.length + acceptedFiles.length > maxFiles) {
        setError(`You can only upload a maximum of ${maxFiles} files`);
        return;
      }

      const newFiles = acceptedFiles.map((file) =>
        Object.assign(file, {
          id: `${file.name}-${Date.now()}`,
          preview: file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : undefined,
          uploadProgress: 100, // Simulating completed upload for UI purposes
        }),
      ) as FileWithPreview[];

      const updatedFiles = [...files, ...newFiles];
      setFiles(updatedFiles);
      onFilesChange(updatedFiles);
      setError(null);
    },
    [files, maxFiles, onFilesChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize,
    accept: acceptedFileTypes.reduce((acc, type) => {
      // Convert file extensions to MIME types
      const mimeType =
        type === ".pdf"
          ? { "application/pdf": [] }
          : type === ".doc" || type === ".docx"
            ? {
                "application/msword": [],
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                  [],
              }
            : type === ".xls" || type === ".xlsx"
              ? {
                  "application/vnd.ms-excel": [],
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                    [],
                }
              : {};
      return { ...acc, ...mimeType };
    }, {}),
    onDropRejected: (rejectedFiles) => {
      if (rejectedFiles[0]?.errors[0]?.code === "file-too-large") {
        setError(`File is too large. Max size is ${maxSize / 1048576}MB`);
      } else if (rejectedFiles[0]?.errors[0]?.code === "file-invalid-type") {
        setError(
          `Invalid file type. Accepted types: ${acceptedFileTypes.join(", ")}`,
        );
      } else {
        setError("Error uploading file. Please try again.");
      }
    },
  });

  const removeFile = (id: string) => {
    const updatedFiles = files.filter((file) => file.id !== id);
    setFiles(updatedFiles);
    onFilesChange(updatedFiles);
  };

  const getFileIcon = (fileName: string) => {
    const extension = fileName.split(".").pop()?.toLowerCase();
    return <FileText className="h-6 w-6 text-blue-500" />;
  };

  return (
    <div className="w-full bg-white p-6 rounded-lg border border-gray-200">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive ? "border-primary bg-primary/5" : "border-gray-300 hover:border-primary/50"}`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center space-y-4">
          <Upload className="h-12 w-12 text-gray-400" />
          <div>
            <p className="text-lg font-medium">Drag and drop your files here</p>
            <p className="text-sm text-gray-500 mt-1">
              or <span className="text-primary font-medium">browse files</span>{" "}
              from your computer
            </p>
          </div>
          <div className="text-xs text-gray-500">
            <p>Accepted file types: {acceptedFileTypes.join(", ")}</p>
            <p>Maximum file size: {maxSize / 1048576}MB</p>
            <p>Maximum files: {maxFiles}</p>
          </div>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {files.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-medium">
            Uploaded Files ({files.length}/{maxFiles})
          </h3>
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-md"
              >
                <div className="flex items-center space-x-3">
                  {getFileIcon(file.name)}
                  <div>
                    <p className="text-sm font-medium truncate max-w-[200px] sm:max-w-[300px]">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {file.uploadProgress !== undefined &&
                  file.uploadProgress < 100 ? (
                    <div className="w-24">
                      <Progress value={file.uploadProgress} className="h-2" />
                    </div>
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(file.id);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentUploader;
