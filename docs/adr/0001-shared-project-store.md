# Keep project records in a shared PostgreSQL database

**Accepted for the planned persistence milestone.**

Agents working from different repositories or checkouts need to find the same decisions. Triad will store project records and revision history centrally in PostgreSQL. Repository-owned Markdown would simplify code review but require coordinating revisions across checkouts. Teams can export documents for review while retaining a shared record identity.

Use pgvector in the same database so semantic matches can reference a project record and revision directly. A separate vector service would add a second system to operate and synchronize. Embeddings can be regenerated from saved text, and a failed indexing attempt must leave the saved revision readable.
