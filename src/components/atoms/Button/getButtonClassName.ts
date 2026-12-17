import { type ButtonTone } from "@/models/ui/ButtonTone";
import { classNames } from "@/utils/view/classNames";

import styles from "./Button.module.css";

export const getButtonClassName = (tone: ButtonTone) => classNames(styles.button, styles[tone]);
