import React from "react";
import DOMPurify from "dompurify";
import "./VerticalSteps.scss";

type VerticalStepsProps = {
    steps: Array<string | React.ReactNode>;
};

const VerticalSteps: React.FC<VerticalStepsProps> = ({ steps }) => {
    return (
        <div className="vertical-steps-container">
            {steps.map((step, index) => (
                <div key={index} className="step-container">
                    <div className="circle">{index + 1}</div>
                    <div className="line"></div>
                    {typeof step === "string" ? (
                        <div
                            className="text"
                            dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(step)
                            }}
                        />
                    ) : (
                        <div className="text">{step}</div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default VerticalSteps;
