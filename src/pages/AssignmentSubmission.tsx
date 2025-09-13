import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import MultiStepForm from "@/components/MultiStepForm";
import ReferralSystem from "@/components/ReferralSystem";

const AssignmentSubmission = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 flex flex-col lg:flex-row gap-6">
      <div className="flex-1">
        <h1 className="text-3xl font-bold mb-6 text-primary">
          Submit Your Assignment
        </h1>
        <p className="text-muted-foreground mb-8">
          Fill in your assignment details, upload necessary documents, and
          proceed to payment to get expert help with your academic work.
        </p>

        <Card className="shadow-lg bg-white">
          <CardContent className="p-6">
            <MultiStepForm />
          </CardContent>
        </Card>
      </div>

      <div className="lg:w-80">
        <div className="sticky top-8">
          <ReferralSystem />

          <Card className="mt-6 bg-white shadow-md">
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-2">Need Help?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                For technical assignments or special requirements, contact us
                directly via WhatsApp.
              </p>
              <div className="flex items-center gap-2 text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-green-500"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span>+1 (646) 444-1186</span>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6 bg-white shadow-md">
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-2">
                Pricing Information
              </h3>
              <ul className="text-sm space-y-2">
                <li className="flex justify-between">
                  <span>Essay (per page):</span>
                  <span className="font-medium">$7.00</span>
                </li>
                <li className="flex justify-between">
                  <span>5+ pages discount:</span>
                  <span className="font-medium">$0.50/page</span>
                </li>
                <li className="flex justify-between">
                  <span>10+ pages discount:</span>
                  <span className="font-medium">$1.00/page</span>
                </li>
                <li className="flex justify-between">
                  <span>Referral discount:</span>
                  <span className="font-medium">50% off</span>
                </li>
                <li className="text-xs text-muted-foreground mt-2">
                  Technical assignments require custom pricing. Please contact
                  via WhatsApp.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AssignmentSubmission;