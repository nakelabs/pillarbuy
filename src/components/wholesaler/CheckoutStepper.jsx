import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
    { num: 1, label: 'Cart' },
    { num: 2, label: 'Shipping' },
    { num: 3, label: 'Review' },
    { num: 4, label: 'Payment' },
];

/**
 * Clean 4-step checkout progress bar shared across Cart -> Shipping -> Review -> Payment.
 */
export default function CheckoutStepper({ currentStep = 1 }) {
    return (
        <div className="bg-white border-b border-slate-200/70">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
                <div className="flex items-center justify-between max-w-xl mx-auto">
                    {STEPS.map((step, idx) => {
                        const isCompleted = step.num < currentStep;
                        const isCurrent = step.num === currentStep;
                        return (
                            <React.Fragment key={step.num}>
                                <div className="flex items-center gap-2">
                                    <div
                                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-semibold transition-colors ${
                                            isCompleted
                                                ? 'bg-[#24B36B] text-white'
                                                : isCurrent
                                                ? 'bg-[#F4FBF7] text-[#1D955A] border border-[#24B36B]'
                                                : 'bg-slate-50 text-slate-400 border border-slate-200'
                                        }`}
                                    >
                                        {isCompleted ? <Check size={12} /> : step.num}
                                    </div>
                                    <span
                                        className={`text-xs hidden sm:inline ${
                                            isCurrent
                                                ? 'font-semibold text-slate-950'
                                                : isCompleted
                                                ? 'font-medium text-slate-700'
                                                : 'font-medium text-slate-400'
                                        }`}
                                    >
                                        {step.label}
                                    </span>
                                </div>
                                {idx < STEPS.length - 1 && (
                                    <div
                                        className={`flex-1 h-[2px] mx-3 rounded-full ${
                                            isCompleted ? 'bg-[#24B36B]' : 'bg-slate-200/80'
                                        }`}
                                    />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
