import { initialMessagesFromMemory, useChat } from "@anvia/react";
import { ChatProvider, Thread, Composer, Message } from "@anvia/react-ui";
import "@anvia/react-ui/styles.css";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
  loader: async () => {
    const res = await fetch("http://localhost:8000/api/chat");
    const messages = await res.json();
    return messages;
  },
});

function Home() {
  const messages = Route.useLoaderData();

  console.log("messages", messages);
  const chat = useChat({
    endpoint: "http://localhost:8000/api/chat",
    initialMessages: initialMessagesFromMemory(messages),
  });

  return (
    <div className="mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-background sm:max-w-lg">
      <header className="flex shrink-0 items-center gap-3 border-b border-border/80 bg-background/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <span className="text-lg leading-none">🌱</span>
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold leading-tight">
            Health Buddy
          </h1>
          <p className="truncate text-xs text-muted-foreground">
            Your gentle coach for sleep, food, movement & stress
          </p>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <ChatProvider controller={chat}>
          <Thread.Root className="flex min-h-0 flex-1 flex-col">
            <Thread.Viewport
              className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-4"
              autoScroll
            >
              <Thread.Empty className="m-auto max-w-[85%] text-balance text-center text-sm text-muted-foreground">
                Ask your first question.
              </Thread.Empty>
              <Thread.Suggestions className="flex flex-wrap justify-center gap-2 px-2" />
              <Thread.Messages className="flex flex-col gap-3">
                {(message) => (
                  <Message.Root className="group flex max-w-[85%] flex-col gap-1 data-[role=assistant]:mr-auto data-[role=assistant]:items-start data-[role=user]:ml-auto data-[role=user]:items-end">
                    <Message.Content className="rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm group-data-[role=assistant]:rounded-bl-sm group-data-[role=assistant]:bg-muted group-data-[role=assistant]:text-foreground group-data-[role=user]:rounded-br-sm group-data-[role=user]:bg-primary group-data-[role=user]:text-primary-foreground">
                      <Message.Parts>
                        {(part) => {
                          if (part.type === "text") {
                            return (
                              <Message.Part className="whitespace-pre-wrap break-words [&_a]:underline [&_p]:m-0">
                                <Message.Markdown />
                              </Message.Part>
                            );
                          }

                          if (part.type === "attachment") {
                            return (
                              <Message.Part className="mt-1">
                                <Message.Attachment className="max-w-full overflow-hidden rounded-xl border border-border" />
                              </Message.Part>
                            );
                          }

                          if (part.type === "tool") {
                            return (
                              <Message.Part className="mt-1">
                                <Message.Tool
                                  className="rounded-xl border border-border bg-background/60 p-2 text-xs text-muted-foreground"
                                  renderWhen="always"
                                />
                              </Message.Part>
                            );
                          }

                          return <Message.Part />;
                        }}
                      </Message.Parts>
                    </Message.Content>
                    {message.role === "assistant" ? (
                      <Message.Actions className="flex gap-3 px-1 text-xs text-muted-foreground">
                        <Message.Copy className="transition-colors hover:text-foreground">
                          Copy
                        </Message.Copy>
                        <Message.Regenerate className="transition-colors hover:text-foreground">
                          Regenerate
                        </Message.Regenerate>
                      </Message.Actions>
                    ) : null}
                  </Message.Root>
                )}
              </Thread.Messages>
              <Thread.Error className="mx-auto rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive" />
            </Thread.Viewport>
          </Thread.Root>
          <Composer.Root className="flex shrink-0 items-end gap-2 border-t border-border/80 bg-background px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Composer.Input
              minRows={1}
              maxRows={6}
              placeholder="Message Anvia..."
              className="flex-1 rounded-2xl border border-border bg-muted px-4 py-2.5 text-sm leading-relaxed outline-none focus-visible:border-ring"
            />
            {chat.status === "streaming" ? (
              <Composer.Stop className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground active:scale-95">
                Stop
              </Composer.Stop>
            ) : (
              <Composer.Submit className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground disabled:opacity-40 active:scale-95">
                Send
              </Composer.Submit>
            )}
          </Composer.Root>
        </ChatProvider>
      </main>
    </div>
  );
}
