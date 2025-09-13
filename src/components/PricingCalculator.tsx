import React, { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { InfoIcon } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./ui/tooltip";

interface PricingCalculatorProps {
  pageCount?: number;
  numPages?: number; // Alternative prop name for compatibility
  assignmentType: "essay" | "technical" | "other";
  hasReferralDiscount?: boolean;
  onPriceCalculated?: (price: number) => void;
}

const PricingCalculator = ({
  pageCount,
  numPages,
  assignmentType = "essay",
  hasReferralDiscount = false,
  onPriceCalculated,
}: PricingCalculatorProps) => {
  // Use either pageCount or numPages prop
  const actualPageCount = pageCount || numPages || 1;
  
  const [basePrice, setBasePrice] = useState(0);
  const [pageDiscount, setPageDiscount] = useState(0);
  const [referralDiscount, setReferralDiscount] = useState(0);
  const [finalPrice, setFinalPrice] = useState(0);

  // Constants for pricing
  const PRICE_PER_PAGE = 7;
  const DISCOUNT_5_PAGES = 0.5;
  const DISCOUNT_10_PAGES = 1;
  const REFERRAL_DISCOUNT_PERCENT = 50;

  useEffect(() => {
    // Calculate base price
    let calculatedBasePrice = 0;

    if (assignmentType === "essay") {
      calculatedBasePrice = actualPageCount * PRICE_PER_PAGE;
      setBasePrice(calculatedBasePrice);

      // Calculate page count discount
      let calculatedPageDiscount = 0;
      if (actualPageCount > 10) {
        calculatedPageDiscount = actualPageCount * DISCOUNT_10_PAGES;
      } else if (actualPageCount > 5) {
        calculatedPageDiscount = actualPageCount * DISCOUNT_5_PAGES;
      }
      setPageDiscount(calculatedPageDiscount);

      // Calculate referral discount
      const calculatedReferralDiscount = hasReferralDiscount
        ? (calculatedBasePrice - calculatedPageDiscount) *
          (REFERRAL_DISCOUNT_PERCENT / 100)
        : 0;
      setReferralDiscount(calculatedReferralDiscount);

      // Calculate final price
      const calculatedFinalPrice =
        calculatedBasePrice -
        calculatedPageDiscount -
        calculatedReferralDiscount;
      setFinalPrice(calculatedFinalPrice);

      // Notify parent component of the calculated price
      if (onPriceCalculated) {
        onPriceCalculated(calculatedFinalPrice);
      }
    } else {
      // For non-essay assignments, set price to 0 (contact required)
      setBasePrice(0);
      setPageDiscount(0);
      setReferralDiscount(0);
      setFinalPrice(0);
      if (onPriceCalculated) {
        onPriceCalculated(0);
      }
    }
  }, [actualPageCount, assignmentType, hasReferralDiscount, onPriceCalculated]);

  return (
    <Card className="w-full bg-white shadow-md">
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Price Calculation</h3>
          {assignmentType === "technical" || assignmentType === "other" ? (
            <Badge
              variant="outline"
              className="bg-yellow-100 text-yellow-800 border-yellow-300"
            >
              Contact Required
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="bg-green-100 text-green-800 border-green-300"
            >
              Automatic Pricing
            </Badge>
          )}
        </div>

        {assignmentType === "essay" ? (
          <>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  Base Price ({actualPageCount} {actualPageCount === 1 ? "page" : "pages"} ×
                  ${PRICE_PER_PAGE}/page)
                </span>
                <span className="font-medium">${basePrice.toFixed(2)}</span>
              </div>

              {pageDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span className="flex items-center">
                    Page Count Discount
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <InfoIcon className="h-4 w-4 ml-1 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            5+ pages: $0.50 off per page
                            <br />
                            10+ pages: $1.00 off per page
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </span>
                  <span>-${pageDiscount.toFixed(2)}</span>
                </div>
              )}

              {hasReferralDiscount && (
                <div className="flex justify-between text-green-600">
                  <span className="flex items-center">
                    Referral Discount (50%)
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <InfoIcon className="h-4 w-4 ml-1 cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>50% off for referring a friend</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </span>
                  <span>-${referralDiscount.toFixed(2)}</span>
                </div>
              )}

              <Separator className="my-2" />

              <div className="flex justify-between font-bold text-lg">
                <span>Total Price</span>
                <span className="text-blue-600">${finalPrice.toFixed(2)}</span>
              </div>
            </div>

            <div className="mt-4 text-xs text-gray-500">
              <p>Pricing Rules:</p>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Base price: ${PRICE_PER_PAGE} per page</li>
                <li>
                  5+ pages: ${DISCOUNT_5_PAGES.toFixed(2)} discount per page
                </li>
                <li>
                  10+ pages: ${DISCOUNT_10_PAGES.toFixed(2)} discount per page
                </li>
                <li>
                  Referral discount: {REFERRAL_DISCOUNT_PERCENT}% off total
                </li>
              </ul>
            </div>
          </>
        ) : (
          <div className="p-4 bg-yellow-50 rounded-md">
            <h4 className="font-medium mb-2">Special Pricing Required</h4>
            <p className="text-sm text-gray-600 mb-3">
              {assignmentType === "technical"
                ? "Technical assignments require custom pricing based on complexity and requirements."
                : "Canvas or school website assignments require special access and custom pricing."}
            </p>
            <div className="flex items-center text-sm font-medium text-blue-600">
              <span>Please contact via WhatsApp: +1 (646) 444-1186</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PricingCalculator;