import { formatDateTime } from "@/lib/format";
import { listMessages } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default function MessagesPage() {
  const messages = listMessages();
  return (
    <div>
      <h1 className="font-serif text-4xl">Messages</h1>
      <ul className="mt-6 space-y-4">
        {messages.map((message) => (
          <li key={message.id} className="border border-line bg-card p-4">
            <p className="font-semibold">{message.name}</p>
            <p className="text-sm text-muted">{message.email}{message.phone ? ` · ${message.phone}` : ""} · {formatDateTime(message.created_at)}</p>
            <p className="mt-2 whitespace-pre-wrap">{message.body}</p>
          </li>
        ))}
        {messages.length === 0 ? <li className="text-muted">No messages yet.</li> : null}
      </ul>
    </div>
  );
}
