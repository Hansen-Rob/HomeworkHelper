import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Share2, Copy, Check, Facebook, Twitter, Linkedin } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface ReferralSystemProps {
  referralCode?: string;
  successfulReferrals?: number;
  availableDiscount?: boolean;
}

const ReferralSystem = ({
  referralCode = "STUDENT123",
  successfulReferrals = 2,
  availableDiscount = true,
}: ReferralSystemProps) => {
  const [copied, setCopied] = useState(false);
  const referralLink = `https://studentassignmenthelp.com/refer/${referralCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="w-full max-w-[350px] bg-white shadow-md">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-bold">Referral Program</CardTitle>
          {availableDiscount && (
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              Discount Available
            </Badge>
          )}
        </div>
        <CardDescription>
          Refer friends and get 50% off your next assignment
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Your Referrals</span>
          <span className="font-bold text-lg">{successfulReferrals}</span>
        </div>

        <Separator />

        <div className="space-y-2">
          <label htmlFor="referral-link" className="text-sm font-medium">
            Your Referral Link
          </label>
          <div className="flex space-x-2">
            <Input
              id="referral-link"
              value={referralLink}
              readOnly
              className="text-sm"
            />
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopyLink}
                    className="shrink-0"
                  >
                    {copied ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{copied ? "Copied!" : "Copy link"}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <div className="bg-slate-50 p-3 rounded-md text-sm">
          <p className="font-medium mb-1">How it works:</p>
          <ol className="list-decimal pl-5 space-y-1 text-slate-700">
            <li>Share your unique referral link with friends</li>
            <li>When they sign up and complete an assignment</li>
            <li>You get 50% off your next assignment</li>
          </ol>
        </div>
      </CardContent>

      <CardFooter className="flex-col space-y-3">
        <p className="text-sm text-center w-full">Share via</p>
        <div className="flex justify-center space-x-3 w-full">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full">
                  <Facebook className="h-4 w-4 text-blue-600" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Share on Facebook</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full">
                  <Twitter className="h-4 w-4 text-blue-400" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Share on Twitter</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full">
                  <Linkedin className="h-4 w-4 text-blue-700" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Share on LinkedIn</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full">
                  <Share2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>More options</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </CardFooter>
    </Card>
  );
};

export default ReferralSystem;
