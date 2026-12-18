import { type ContactConcept } from "./ContactConcept";
import { useFakeContactSubmission } from "./useFakeContactSubmission";

type ConceptDemoProps = { concept: ContactConcept; autoSend: boolean };

/** A concept working end to end with a pretend send, and no human check to pass. */
export const ConceptDemo = ({ concept: { Layout }, autoSend }: ConceptDemoProps) => {
  const submission = useFakeContactSubmission(autoSend);

  return <Layout submission={submission} verification={null} runeNumber={null} />;
};
