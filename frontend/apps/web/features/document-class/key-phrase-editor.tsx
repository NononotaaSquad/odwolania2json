import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Plus, X } from "lucide-react";
import { useState } from "react";

import { addKeyPhrase, removeKeyPhrase } from "./class-configuration";

export function KeyPhraseEditor({
  id,
  phrases,
  onChange,
  disabled,
}: {
  id: string;
  phrases: readonly string[];
  onChange: (phrases: string[]) => void;
  disabled: boolean;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    onChange(addKeyPhrase(phrases, draft));
    setDraft("");
  }

  return (
    <div className="flex flex-col gap-2">
      {phrases.length === 0 ? (
        <p className="text-sm text-muted-foreground">Brak fraz kluczowych.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {phrases.map((phrase) => (
            <li
              key={phrase}
              className="inline-flex h-7 items-center gap-1 rounded-sm bg-secondary pr-1 pl-2 text-sm text-secondary-foreground"
            >
              {phrase}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Usuń frazę ${phrase}`}
                disabled={disabled}
                onClick={() => {
                  onChange(removeKeyPhrase(phrases, phrase));
                }}
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          id={id}
          value={draft}
          disabled={disabled}
          onChange={(event) => {
            setDraft(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              add();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || draft.trim() === ""}
          onClick={add}
        >
          <Plus aria-hidden="true" />
          Dodaj frazę
        </Button>
      </div>
    </div>
  );
}
