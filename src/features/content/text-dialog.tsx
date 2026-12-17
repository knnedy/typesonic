import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { updateSettings } from "@/features/settings/settings-store";
import {
  deleteText,
  MAX_LENGTH,
  MAX_TEXTS,
  saveText,
  tidyText,
  useTexts,
  type CustomText,
} from "./texts-store";

/** Adds a text of the user's own, or edits the given one. */
export function TextDialog({
  text,
  trigger,
  typingInput,
}: {
  text?: CustomText;
  trigger: ReactElement;
  /** Gets focus after a save, so typing can start at once. */
  typingInput: RefObject<HTMLElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const done = useRef(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        done.current = false;
        setOpen(next);
      }}>
      <DialogTrigger render={trigger} />
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl"
        // A cancel goes back to the button that opened it.
        finalFocus={() => (done.current ? typingInput.current : true)}>
        <TextForm
          text={text}
          onDone={() => {
            done.current = true;
            setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

/** Only mounted while open, so it always starts from the saved text. */
function TextForm({
  text,
  onDone,
}: {
  text?: CustomText;
  onDone: () => void;
}) {
  const id = useId();
  const full = useTexts((s) => s.texts.length >= MAX_TEXTS) && !text;
  const [title, setTitle] = useState(text?.title ?? "");
  const [body, setBody] = useState(text?.text ?? "");
  const [confirming, setConfirming] = useState(false);

  const save = (event: FormEvent) => {
    event.preventDefault();
    updateSettings({
      mode: "custom",
      textId: saveText({ title, text: body }, text?.id),
    });
    onDone();
  };
  const remove = () => {
    if (!text) return;
    deleteText(text.id);
    updateSettings({ textId: useTexts.getState().texts[0]?.id ?? null });
    onDone();
  };

  return (
    <form onSubmit={save} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{text ? "Edit text" : "Add a text"}</DialogTitle>
        <DialogDescription>
          {full
            ? `You have ${MAX_TEXTS} texts, the most there is room for. Delete one first.`
            : "It stays in this browser. Long texts go on where you stopped."}
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-title`}>Title (optional)</Label>
        <Input
          id={`${id}-title`}
          value={title}
          maxLength={60}
          autoComplete="off"
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-text`}>Text</Label>
        <Textarea
          id={`${id}-text`}
          value={body}
          maxLength={MAX_LENGTH}
          aria-describedby={`${id}-count`}
          className="max-h-[45dvh] min-h-48"
          onChange={(event) => setBody(event.target.value)}
        />
        <p id={`${id}-count`} className="text-muted-foreground tabular-nums">
          {body.length.toLocaleString("en")} of{" "}
          {MAX_LENGTH.toLocaleString("en")} characters
          {body.length >= MAX_LENGTH && ". The rest was cut off."}
        </p>
      </div>
      <DialogFooter>
        {text && (
          <Button
            type="button"
            variant="destructive"
            className="sm:mr-auto"
            onClick={() => (confirming ? remove() : setConfirming(true))}
            onBlur={() => setConfirming(false)}>
            {confirming ? "Delete for good?" : "Delete"}
          </Button>
        )}
        <Button type="submit" disabled={full || !tidyText(body)}>
          Save and type
        </Button>
      </DialogFooter>
    </form>
  );
}
