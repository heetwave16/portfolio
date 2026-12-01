import React from "react";
import { ArrowUpRight } from "lucide-react";
import content from "@/src/content/content.json";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export type LabItemStatus = "ongoing" | "failed" | "shipped";

interface LabItem {
  name: string;
  status: LabItemStatus;
  summary: string;
  url: string;
  urlLabel: string;
}

/**
 * Lab experiments, each labelled with its real status.
 * Snake and Tetris (Py Game Vault) are complete, playable Python builds;
 * the Slate entries are verified features of the shipped, live CLI.
 * Every status reflects what is actually true — no completion claims beyond
 * the verified repositories and the 39/39-checked Slate release.
 */
export const LAB_ITEMS: readonly LabItem[] = [
  {
    name: "Snake",
    status: "shipped",
    summary:
      "Playable Python arcade game built from scratch on a fixed-timestep loop, grid collision, and a state machine — runs locally with no engine.",
    url: "https://github.com/heetwave16/py_game_vault",
    urlLabel: "Run Snake",
  },
  {
    name: "Tetris",
    status: "shipped",
    summary:
      "Playable Python tetromino game with rotation matrices, wall/floor collision, and line-clear scoring — runs locally with no engine.",
    url: "https://github.com/heetwave16/py_game_vault",
    urlLabel: "Run Tetris",
  },
  {
    name: "Slate — POSIX shell",
    status: "shipped",
    summary:
      "Browser-native POSIX shell with 50+ commands, pipes, && / || chaining, and output redirection, verified by a 39/39 terminal suite.",
    url: "https://github.com/heetwave16/slate_vision-cli",
    urlLabel: "Slate source",
  },
  {
    name: "Slate — filesystem graph",
    status: "shipped",
    summary:
      "60 FPS Coulomb + Hooke force-directed graph that mirrors every filesystem mutation in real time.",
    url: "https://github.com/heetwave16/slate_vision-cli",
    urlLabel: "Slate source",
  },
  {
    name: "Slate — DAG view & virtual Homebrew",
    status: "shipped",
    summary:
      "Hierarchical DAG tree canvas plus virtual package-install experiments, both part of the live 39/39-checked release.",
    url: "https://github.com/heetwave16/slate_vision-cli",
    urlLabel: "Slate source",
  },
] as const;

const STATUS_LABEL: Record<LabItemStatus, string> = {
  ongoing: "Ongoing",
  failed: "Failed",
  shipped: "Shipped",
};

export default function LabSection() {
  return (
    <section id="lab" className="section">
      <div className="site-wrap">
        <SectionHeader
          label={content.lab.eyebrow}
          title={content.lab.heading}
          intro={content.lab.subtitle}
        />

        <ul className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {LAB_ITEMS.map((item) => (
            <Reveal as="li" key={item.name}>
              <article
                className="card-interactive flex h-full flex-col p-5"
                data-cursor="view"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="h3 text-[var(--text)]">{item.name}</h3>
                  <span
                    className={`pill ${
                      item.status === "shipped"
                        ? "pill-merged"
                        : "pill-open"
                    }`}
                  >
                    {STATUS_LABEL[item.status]}
                  </span>
                </div>

                <p className="body-copy mt-2.5">
                  {item.summary}
                </p>

                <div className="mt-auto pt-5">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-[length:var(--text-small)]"
                  >
                    {item.urlLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
