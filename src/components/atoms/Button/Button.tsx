import { type ComponentPropsWithoutRef } from "react";

import { type ButtonTone } from "@/models/ui/ButtonTone";

import { getButtonClassName } from "./getButtonClassName";

type ButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className"> & { tone?: ButtonTone };

export const Button = ({ type = "button", tone = "quiet", ...props }: ButtonProps) => (
  <button className={getButtonClassName(tone)} type={type} {...props} />
);
