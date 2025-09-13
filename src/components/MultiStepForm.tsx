import React, { useState } from "react";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import DocumentUploader from "./DocumentUploader";
import PricingCalculator from "./PricingCalculator";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { format } from "date-fns";

// Helper to safely get current user id without requiring AuthProvider (works in storyboards too)
const getCurrentUserId = (): string | null => {
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null');
    return u?.id || null;
  } catch {
    return null;
  }
};

interface MultiStepFormProps {
  onComplete?: (data: FormData) => void;
  hasReferralDiscount?: boolean;
}

interface FormData {
  courseTitle: string;
  courseCode: string;
  assignmentType: string;
  numPages: number;
  dueDate: Date | null;
  instructions: string;
  documents: File[];
  paymentMethod: string;
  totalPrice: number;
  paymentScreenshot: File | null;
}

const MultiStepForm: React.FC<MultiStepFormProps> = ({
  onComplete = () => {},
  hasReferralDiscount = false,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [formData, setFormData] = useState<FormData>({
    courseTitle: "",
    courseCode: "",
    assignmentType: "essay",
    numPages: 1,
    dueDate: null,
    instructions: "",
    documents: [],
    paymentMethod: "paypal",
    totalPrice: 0,
    paymentScreenshot: null,
  });

  const steps = [
    "Assignment Details",
    "Document Upload",
    "Price Review",
    "Payment",
    "Payment Proof",
    "Confirmation",
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // Save submitted assignment as pending for the logged-in user (if any)
    try {
      const userId = getCurrentUserId();
      if (userId) {
        const key = `assignments_${userId}`;
        const existing: any[] = JSON.parse(localStorage.getItem(key) || "[]");
        const newAssignment = {
          id: Date.now().toString(),
          title: formData.courseTitle || "Assignment",
          course: formData.courseCode || formData.courseTitle || "Course",
          status: "pending" as const,
          submittedDate: new Date().toISOString(),
          dueDate: (formData.dueDate ? formData.dueDate : new Date()).toISOString(),
          pages: formData.numPages,
          price: formData.totalPrice || 0,
          // persist details needed by owner
          instructions: formData.instructions,
          paymentVerified: false,
          paymentProofUrl: formData.paymentScreenshot ? URL.createObjectURL(formData.paymentScreenshot) : undefined,
        };
        existing.push(newAssignment);
        localStorage.setItem(key, JSON.stringify(existing));
      }
    } catch (e) {
      console.error("Failed to save assignment", e);
    }

    onComplete(formData);
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const updateFormData = (key: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleDocumentsChange = (files: File[]) => {
    updateFormData("documents", files);
  };

  const handlePriceChange = (price: number) => {
    updateFormData("totalPrice", price);
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0: // Assignment Details
        return (
          formData.courseTitle &&
          formData.assignmentType &&
          formData.numPages > 0 &&
          formData.instructions
        );
      case 1: // Document Upload - optional
        return true;
      case 2: // Price Review
        return formData.totalPrice >= 0;
      case 3: // Payment
        return !!formData.paymentMethod;
      case 4: // Payment Proof
        return !!formData.paymentScreenshot;
      default:
        return true;
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto bg-white">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          Submit Your Assignment
        </CardTitle>
        <CardDescription className="text-center">
          Complete the form below to submit your assignment for completion
        </CardDescription>

        <div className="mt-6">
          <Progress
            value={(currentStep / (steps.length - 1)) * 100}
            className="h-2"
          />

          <div className="flex justify-between mt-2">
            {steps.map((step, index) => (
              <div
                key={index}
                className={`flex flex-col items-center ${index <= currentStep ? "text-primary" : "text-muted-foreground"}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 
                    ${
                      index < currentStep
                        ? "bg-primary text-white"
                        : index === currentStep
                          ? "border-2 border-primary"
                          : "border-2 border-muted"
                    }`}
                >
                  {index < currentStep ? <Check size={16} /> : index + 1}
                </div>
                <span className="text-xs hidden sm:block">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {currentStep === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="courseTitle">Course Title</Label>
                <Input
                  id="courseTitle"
                  placeholder="e.g. Introduction to Psychology"
                  value={formData.courseTitle}
                  onChange={(e) =>
                    updateFormData("courseTitle", e.target.value)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="courseCode">Course Code (Optional)</Label>
                <Input
                  id="courseCode"
                  placeholder="e.g. PSY101"
                  value={formData.courseCode}
                  onChange={(e) => updateFormData("courseCode", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="assignmentType">Assignment Type</Label>
                <Select
                  value={formData.assignmentType}
                  onValueChange={(value) =>
                    updateFormData("assignmentType", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select assignment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="essay">Essay</SelectItem>
                    <SelectItem value="research">Research Paper</SelectItem>
                    <SelectItem value="technical">
                      Technical Assignment
                    </SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="numPages">Number of Pages</Label>
                <Input
                  id="numPages"
                  type="number"
                  min="1"
                  value={formData.numPages}
                  onChange={(e) =>
                    updateFormData("numPages", parseInt(e.target.value) || 1)
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    {formData.dueDate
                      ? format(formData.dueDate, "PPP")
                      : "Select a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={formData.dueDate || undefined}
                    onSelect={(date) => updateFormData("dueDate", date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instructions">Assignment Instructions</Label>
              <Textarea
                id="instructions"
                placeholder="Provide any specific instructions or requirements for your assignment"
                className="min-h-[100px]"
                value={formData.instructions}
                onChange={(e) => updateFormData("instructions", e.target.value)}
              />
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="text-center mb-4">
              <h3 className="text-lg font-medium mb-2">Document Upload (Optional)</h3>
              <p className="text-sm text-gray-600">
                You can skip this step if you don't have documents to upload. 
                All necessary information can be provided in the assignment instructions.
              </p>
            </div>
            <DocumentUploader
              onFilesChange={handleDocumentsChange}
              files={formData.documents}
            />
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Tip:</strong> If you don't have files to upload, you can provide all 
                assignment details in the instructions field from the previous step.
              </p>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <PricingCalculator
              pageCount={formData.numPages}
              assignmentType={formData.assignmentType as "essay" | "technical" | "other"}
              hasReferralDiscount={hasReferralDiscount}
              onPriceCalculated={handlePriceChange}
            />
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-medium text-lg mb-2">Order Summary</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Course:</span>
                  <span className="font-medium">{formData.courseTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span>Assignment Type:</span>
                  <span className="font-medium">{formData.assignmentType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pages:</span>
                  <span className="font-medium">{formData.numPages}</span>
                </div>
                <div className="flex justify-between border-t pt-1 mt-1">
                  <span>Total Price:</span>
                  <span className="font-bold">
                    ${formData.totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium">Select Payment Method</h3>

              <Tabs
                defaultValue="paypal"
                value={formData.paymentMethod}
                onValueChange={(value) =>
                  updateFormData("paymentMethod", value)
                }
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="paypal">PayPal</TabsTrigger>
                  <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
                </TabsList>
                <TabsContent value="paypal" className="space-y-4 mt-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm">
                      Please send payment to the following PayPal account:
                    </p>
                    <p className="font-medium mt-2">hsnrobertp@gmail.com</p>
                    <p className="text-xs mt-4">
                      After payment, click Next to upload your payment screenshot.
                    </p>
                  </div>
                </TabsContent>
                <TabsContent value="whatsapp" className="space-y-4 mt-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm">
                      Contact us on WhatsApp to arrange payment:
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <p className="font-medium">+1 (646) 444-1186</p>
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => {
                          const msg = `Hi! I'd like to arrange payment for my assignment.\nCourse: ${formData.courseTitle}\nType: ${formData.assignmentType}\nPages: ${formData.numPages}\nTotal: $${formData.totalPrice.toFixed(2)}`;
                          window.open(`https://wa.me/16464441186?text=${encodeURIComponent(msg)}`, '_blank');
                        }}
                      >
                        Open WhatsApp
                      </Button>
                    </div>
                    <p className="text-xs mt-4">
                      After contacting us, click Next to upload your payment screenshot.
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Upload Payment Screenshot</h3>
            <p className="text-sm text-gray-600">
              Please upload a screenshot of your payment confirmation from PayPal or WhatsApp.
            </p>
            <div className="space-y-2">
              <Label htmlFor="paymentScreenshot">Payment Screenshot (required)</Label>
              <Input
                id="paymentScreenshot"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
                  updateFormData("paymentScreenshot", file);
                }}
              />
            </div>
            {formData.paymentScreenshot && (
              <div className="mt-2">
                <p className="text-sm text-muted-foreground mb-2">Preview:</p>
                <img
                  src={URL.createObjectURL(formData.paymentScreenshot)}
                  alt="Payment screenshot preview"
                  className="max-h-64 rounded border"
                />
              </div>
            )}
          </div>
        )}

        {currentStep === 5 && (
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 mb-4">
              <Check size={32} />
            </div>
            <h3 className="text-xl font-bold">
              Assignment Submitted Successfully!
            </h3>
            <p className="text-muted-foreground">
              Thank you for your submission. We will begin working on your
              assignment right away. You will receive your completed work
              through your account dashboard.
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        {currentStep > 0 && currentStep < steps.length - 1 && (
          <Button
            variant="outline"
            onClick={handlePrevious}
            className="flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back
          </Button>
        )}

        {currentStep === 0 && <div />}

        {currentStep < steps.length - 2 && (
          <Button
            onClick={handleNext}
            disabled={!isStepValid()}
            className="flex items-center gap-2 ml-auto"
          >
            {currentStep === 1 ? 'Continue (Skip Upload)' : 'Next'} <ArrowRight size={16} />
          </Button>
        )}

        {currentStep === steps.length - 2 && (
          <Button
            onClick={handleSubmit}
            disabled={!isStepValid()}
            className="flex items-center gap-2 ml-auto"
          >
            Submit Assignment <ArrowRight size={16} />
          </Button>
        )}

        {currentStep === steps.length - 1 && (
          <Button
            onClick={() => {
              // Use window.location for navigation to avoid Router dependency
              if (typeof window !== 'undefined') {
                window.location.href = '/dashboard';
              }
            }}
            className="mx-auto"
          >
            Go to Dashboard
          </Button>
        )}
      </CardFooter>
    </Card>
  );
};

export default MultiStepForm;