import { Link, type LinkProps } from "react-router";

import { type ButtonTone } from "@/models/ui/ButtonTone";

import { getButtonClassName } from "./getButtonClassName";

type ButtonLinkProps = Omit<LinkProps, "className"> & { tone?: ButtonTone };

/** A link to another page that looks like a button. */
export const ButtonLink = ({ tone = "primary", ...props }: ButtonLinkProps) => (
  <Link className={getButtonClassName(tone)} {...props} />
);
