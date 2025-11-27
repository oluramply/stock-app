import {
  PromptInput,
  PromptInputBody,
  PromptInputTools,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputMessage,
  PromptInputTextarea,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputAttachmentButton,
} from "../input";
import { ChatStatus } from "ai";
import { MicIcon } from "lucide-react";

interface ChatComposerProps {
  status: ChatStatus;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSubmit: (message: PromptInputMessage) => void;
}

const ChatComposer = ({ inputValue, status, onInputChange, onSubmit }: ChatComposerProps) => (
  <div className="absolute bottom-0 left-0 right-0 w-full bg-sidebar">
    <div className="pb-4 px-4 max-w-3xl mx-auto">
      <PromptInput globalDrop multiple onSubmit={onSubmit}>
        <PromptInputAttachments>{(attachment) => <PromptInputAttachment data={attachment} />}</PromptInputAttachments>

        <PromptInputBody>
          <PromptInputTextarea onChange={(event) => onInputChange(event.target.value)} value={inputValue} />
        </PromptInputBody>

        <PromptInputFooter>
          <PromptInputTools>
            <PromptInputAttachmentButton />
            <PromptInputButton disabled>
              <MicIcon size={16} />
              <span className="sr-only">Microphone</span>
            </PromptInputButton>
          </PromptInputTools>
          <PromptInputSubmit disabled={!(inputValue.trim() || status) || status === "streaming"} status={status} />
        </PromptInputFooter>
      </PromptInput>
    </div>
  </div>
);

export default ChatComposer;
