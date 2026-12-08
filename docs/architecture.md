# Triad architecture

Triad gives agents working on the same project a common record of its architecture. An agent should be able to answer “Why did we choose this design?” with a reference to the original decision and its consequences.

## Available today

An MCP host connects to the local Streamable HTTP endpoint at `http://127.0.0.1:3000/mcp`. Through resource discovery and reads, it can retrieve this document at `triad://overview` as Markdown. Each request is independent, so several clients can read the overview from one running process. The server reads its packaged copy of this file on demand.

The solid arrows show the running system. Dotted arrows show the planned project workflow.

```mermaid
flowchart LR
    Host["Agent with MCP client"] -->|List and read resources| Triad["Triad MCP server"]
    Triad -->|Read overview| Doc["Architecture Markdown"]
    Skills["Agent skills"] -.->|Guide design work| Host
    Host -.->|Record or find a decision| Triad
    Triad -.->|Project records and revisions| DB[("PostgreSQL")]
    Triad -.->|Index and search revisions| Vectors["pgvector in the same database"]
```

## Planned project records

A project owns its decision records, design documents, and domain language dictionary. The calling agent brings its model and working context. Triad will validate and store what the agent submits and return a reference that another agent can read.

| Record | What an agent contributes | What another agent can use |
| --- | --- | --- |
| Architecture decision record (ADR) | Context, alternatives, chosen design, and consequences | Rationale, decision status, and a link to a successor if the decision changes |
| Design document | Markdown, Mermaid diagram source, and references to decisions | A readable explanation of structure or behavior tied to its rationale |
| Dictionary entry | A term, its project-specific meaning, and an example when helpful | Consistent vocabulary across documents and diagrams |

PostgreSQL will own the records and their revision history. Repository exports will be snapshots of those records. Semantic search will use derived embeddings stored with pgvector. Each match will identify the project, record, and source revision so the agent can inspect the original. Rebuilding an index or retrying failed indexing must preserve saved decisions and their history.

## Planned workflow across agents

For example, one agent records why an order workflow uses a queue. Later, another agent asks how orders survive a downstream outage. Semantic search helps it find the earlier decision even when the wording differs.

```mermaid
sequenceDiagram
    participant A as Authoring agent
    participant T as Triad
    participant P as PostgreSQL with pgvector
    participant B as Documenting agent
    A->>A: Use a skill to evaluate queueing trade-offs
    A->>T: Submit ADR for the orders project
    T->>P: Save decision and revision
    T-->>A: Return decision reference
    T->>P: Index text for the saved revision
    B->>T: Search the orders project for outage handling
    T->>P: Find matching revisions within the project
    T-->>B: Return matches with source references
    B->>T: Read the ADR and project dictionary
    T-->>B: Return rationale and terms
    B->>T: Save a sequence diagram citing the ADR
```

## Next design milestone

Use the orders example to specify the first end-to-end feature. Define how agents select and access a project, submit and supersede an ADR, resolve a revision, and use dictionary terms in a linked design document. Specify the embedding provider, indexing retries, and project-scoped retrieval as part of search design. The feature plan should include a two-agent acceptance test and a case where a search in a different project cannot retrieve the orders decision.
