import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { ProblemForm } from "./ProblemForm";

export const metadata: Metadata = {
  title: "Proposer un problème",
  description: "Racontez à MAF TECH un problème du quotidien en Guinée.",
};

export default function Proposer() {
  return (
    <>
      <PageHead
        label="Votre avis"
        title="Racontez votre problème"
        intro="Un seul problème à la fois, avec vos mots. Plus c'est concret, mieux nous pouvons vous aider."
      />
      <div className="wrap section">
        <ProblemForm />
      </div>
    </>
  );
}
