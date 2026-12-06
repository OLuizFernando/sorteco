import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import type { ReactNode } from "react";

type NoticeProps = {
  tone: "success" | "error";
  children: ReactNode;
};

export default function Notice({ tone, children }: NoticeProps) {
  const Icon = tone === "success" ? CheckCircle : WarningCircle;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex gap-3 rounded-field px-4 py-3 text-[16px] ${
        tone === "success"
          ? "bg-success-soft text-success"
          : "bg-danger-soft text-danger"
      }`}
    >
      <span className="mt-0.5 shrink-0">
        <Icon />
      </span>
      <div className="font-semibold">{children}</div>
    </div>
  );
}
