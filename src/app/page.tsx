import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
  MessageBotAvatar,
  MessageAttachment,
  MessageAttachments,
} from "@/components/ai/message";
import Container from "@/components/ai/container";
import { CopyIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import { Conversation, ConversationEmptyState, ConversationScrollButton } from "@/components/ai/conversation";

const Home = () => (
  <Container>
    <Conversation>
      <ConversationEmptyState />
      <ConversationScrollButton />

      <MessageBotAvatar />

      <Message from="user">
        <MessageContent>
          <MessageResponse>user</MessageResponse>
        </MessageContent>
        <MessageActions>
          <MessageAction>
            <CopyIcon />
          </MessageAction>
          <MessageAction>
            <ThumbsUpIcon />
          </MessageAction>
          <MessageAction>
            <ThumbsDownIcon />
          </MessageAction>
        </MessageActions>
      </Message>
      <Message from="system">
        <MessageContent>
          <MessageResponse>system</MessageResponse>
        </MessageContent>
      </Message>
      <Message from="assistant">
        <MessageAttachments>
          <MessageAttachment
            data={{
              type: "file",
              mediaType: "application/pdf",
              filename: "react-hooks-guide.pdf",
              url: "https://pdfobject.com/pdf/sample.pdf",
            }}
            key="at-1"
          />
        </MessageAttachments>
        <MessageAttachments>
          <MessageAttachment
            data={{
              type: "file",
              mediaType: "image/jpeg",
              filename: "palace-of-fine-arts.jpg",
              url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop",
            }}
            key="at-1"
          />
        </MessageAttachments>
        <MessageContent>
          <MessageResponse>assistant</MessageResponse>
        </MessageContent>
      </Message>
    </Conversation>
  </Container>
);

export default Home;
