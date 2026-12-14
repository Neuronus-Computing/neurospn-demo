# NeuroSPN — Secure Private Network
<img width="1525" height="760" alt="NeuroSPN" src="https://github.com/user-attachments/assets/dc1382ee-dd76-4f99-b1e5-87f33decc5fb" />


**The NeuroSPN extension, built into NeuroBrowser — the private routing network of the Neuronus ecosystem.**

`Vue 3` · `Manifest V3` · `Ships with: NeuroBrowser` · `Status: public UI demo` · `License: Apache 2.0`

> [!NOTE]
> **Just want to use NeuroSPN?** You don't need this repository. NeuroSPN comes preinstalled in NeuroBrowser — download the browser and it's already there. <!-- TODO: NeuroBrowser download link -->
> This repository is for developers who want to see how the interface is built.

> [!IMPORTANT]
> **This repository is a public UI snapshot.** Every connection, node list, session and credential in this build comes from local JSON files. The extension changes what you see on screen — it does **not** route real traffic. The routing protocol, node software and production services are not part of this repository.

---

## Contents

- [What NeuroSPN is](#what-neurospn-is)
- [Why it is not a VPN](#why-it-is-not-a-vpn)
- [How a connection travels](#how-a-connection-travels)
- [Who knows what](#who-knows-what)
- [Where the exits come from](#where-the-exits-come-from)
- [Choosing your exit](#choosing-your-exit)
- [Network design status](#network-design-status)
- [Where NeuroSPN runs](#where-neurospn-runs)
- [The extension](#the-extension)
- [This repository](#this-repository)
- [Getting started](#getting-started)
- [Mock data](#mock-data)
- [Related projects](#related-projects)

---

## What NeuroSPN is

NeuroSPN sends your internet traffic through several servers before it reaches a website. The website sees the address of the last server — not yours.

Privacy is the default here, not a paid extra. You don't need an email, a phone number or a name to use it.

## Why it is not a VPN

A classic VPN does not remove trust. It moves it. Instead of your internet provider, one VPN company now sees both who you are and every site you visit.

NeuroSPN is built so that **no single server sees both who you are and where you go**.

```mermaid
flowchart LR
  subgraph VPN["Classic VPN — one company sees everything"]
    direction LR
    U1["You"] --> V["VPN server<br/>knows who you are<br/>AND where you go"] --> S1["Website"]
  end
```

```mermaid
flowchart LR
  subgraph SPN["NeuroSPN — knowledge is split"]
    direction LR
    U2["You"] --> G["Guard<br/>knows who you are"] --> R["Relay<br/>knows nothing"] --> E["Exit<br/>knows the website"] --> S2["Website"]
  end
```

## How a connection travels

Your request is wrapped in several layers of encryption on your own device. Each server on the route can remove only its own layer. So each server learns only where to send the packet next — never the whole route.

```mermaid
sequenceDiagram
  autonumber
  participant Y as You (extension)
  participant G as Guard
  participant R as Relay
  participant E as Exit
  participant W as Website
  Y->>G: Request wrapped in 3 layers
  G->>R: Removes layer 1, passes it on
  R->>E: Removes layer 2, passes it on
  E->>W: Removes layer 3, sends the request
  W-->>E: Response
  E-->>Y: Back the same way, wrapped again
```

<!-- TODO: confirm with the dev team before publishing — number of hops, layered encryption model, and whether a device-fingerprint layer is part of the design. -->

## Who knows what

| Point on the route | Knows who you are | Knows which website |
|---|---|---|
| Guard | Yes — sees your IP address | No |
| Relay | No | No |
| Exit | No | Yes |
| Website | No — sees the exit's IP address | Yes |

Your traffic also leaves the network **mixed with traffic from many other people and businesses** that use the same exits. One user is much harder to pick out in a large crowd.

## Where the exits come from

Exits are not a rented block of datacenter addresses. They are real home and mobile connections shared by people running **[NeuroNode](https://github.com/Neuronus-Computing/neuronode-demo)**. Operators are paid for the traffic that passes through their connection.

```mermaid
flowchart LR
  subgraph Supply["Supply"]
    N1["NeuroNode<br/>operator A"]
    N2["NeuroNode<br/>operator B"]
    N3["NeuroNode<br/>operator C"]
  end
  subgraph Net["NeuroSPN network"]
    X["Exit pool"]
  end
  subgraph Demand["Who uses the exits"]
    D1["NeuroSPN users"]
    D2["AI agents"]
    D3["Data companies"]
  end
  N1 --> X
  N2 --> X
  N3 --> X
  X --> D1
  X --> D2
  X --> D3
```

Because every exit is an ordinary consumer connection, traffic leaving NeuroSPN looks like normal home or mobile traffic, not like a known VPN range.

## Choosing your exit
<img width="1498" height="562" alt="Browse Without a Trail 1" src="https://github.com/user-attachments/assets/66659d22-6feb-451b-8fd4-2116aa9edafc" />

You pick the country and the type of connection. Your device picks the exact servers. Our servers never learn what you chose.

1. Neuronus publishes one public list of active NeuroNode servers, with country and connection type. Everyone gets the same list.
2. You choose where you want to appear, for example *Germany, home connection*.
3. The extension filters the list on your device and picks one matching exit at random.
4. It also picks a relay at random. Your guard stays the same for a long time, which makes the route safer.
5. Your traffic goes guard → relay → exit. No Neuronus server is asked which exit you want.

```mermaid
sequenceDiagram
  autonumber
  participant N as Neuronus
  participant Y as Your device
  participant G as Guard
  participant R as Relay
  participant E as Exit
  N->>Y: Public list of servers (same for everyone)
  Note over Y: You choose: Germany, home connection
  Note over Y: Your device picks exit and relay at random
  Y->>G: Traffic, wrapped in layers
  G->>R: Passed along
  R->>E: Passed along
  Note over N: Never told which route you use
```

If a country has only a few servers, the extension warns you: a smaller crowd makes you easier to pick out.

## Network design status

NeuroSPN is being built toward one clear goal:

> **No single company sees your whole path — not even Neuronus.**

Some parts of that goal are in place today. Others are planned. We list them openly.

| Part of the design | What it does | Status |
|---|---|---|
| Multi-hop routing | Traffic passes through several servers, not one | <!-- TODO --> Live / confirm |
| Community exits (NeuroNode) | Exits run by independent operators, not by Neuronus | Live |
| Community relays (NeuroNode relay mode) | Guards and relays also run by independent operators | Planned |
| Route chosen by your device | The extension picks the route itself from a public list of nodes; no server knows your route | Planned |
| Exit country chosen on your device | You pick the country; the extension picks the exact exit from the public list, and warns you when there are only a few | Planned |
| Anonymous access tokens | Proves you paid without revealing which account you are | Planned |
| Route diversity rules | Two servers on one route never share an operator, network or payout wallet | Planned |

```mermaid
flowchart TB
  subgraph Today
    A1["Multi-hop routing"]
    A2["Community exits"]
  end
  subgraph Next
    B1["Community relays"]
    B2["Route chosen by your device"]
    B3["Anonymous access tokens"]
    B4["Route diversity rules"]
  end
  subgraph Goal
    C1["No single company sees<br/>your whole path"]
  end
  A1 --> B1
  A2 --> B1
  B1 --> C1
  B2 --> C1
  B3 --> C1
  B4 --> C1
```

Until every planned part is live, our promise is this: **we keep no records that connect an account to an exit IP address.**

## Where NeuroSPN runs

NeuroSPN is one network with several ways in:

- **NeuroBrowser** — NeuroSPN comes preinstalled. Connect, pick the country you want to appear in, and see your session in one click. NeuroSPN works only in NeuroBrowser.
- **NeuroChat** — questions to AI models go through NeuroSPN, from one shared Neuronus account. The AI company sees the question, but not who asked it: no IP address, no personal account, no payment details.
- **NeuroNode** — the supply side: people sharing their connection become exits for the network.

You can pay for NeuroSPN with NeuroCoin (NCNC) and the other anonymous payment methods used across Neuronus.

## The extension

Sketch of the popup in this demo:

```text
┌──────────────────────────────────────┐
│  NeuroSPN                         ⚙  │
├──────────────────────────────────────┤
│                                      │
│           ●  Connected               │
│                                      │
│   Appear in     Germany · Home    ▾  │
│   Route         You → 3 hops → Exit  │
│   Session       00:12:41             │
│                                      │
│   ┌──────────────────────────────┐   │
│   │          Disconnect          │   │
│   └──────────────────────────────┘   │
│                                      │
├──────────────────────────────────────┤
│   Balance  $12.40          Top up →  │
└──────────────────────────────────────┘
```

How the demo is wired:

```mermaid
flowchart LR
  P["Popup UI<br/>(Vue 3)"] --> A["src/utils/api.js<br/>stubbed client"]
  B["Background<br/>service worker"] --> A
  A --> F1["nodes.json"]
  A --> F2["select_exit.json"]
  A --> F3["status.json"]
  A --> F4["spn_provision.json"]
```

---

## This repository

**Included:** the popup UI, the background service worker skeleton, a stubbed client API layer, and JSON fixtures that simulate a full session.

**Not included:** routing and tunnelling code, node software, authentication against production services, real proxy credentials.

## Getting started

Requirements: Node.js 18+ and pnpm.

```bash
pnpm install
pnpm dev      # development build with hot reload
pnpm build    # production build
```

To test your own build of this demo, load it into NeuroBrowser next to (or instead of) the preinstalled NeuroSPN:

1. Open the extensions page in NeuroBrowser <!-- TODO: confirm the address, e.g. neurobrowser://extensions/ -->
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select the build folder <!-- TODO: confirm exact path: dist/ or dist/chromium/ -->

NeuroSPN is made for NeuroBrowser only. Other browsers, including Chrome, are not supported.

## Mock data

Everything the UI shows comes from `src/data/`, loaded through `src/utils/api.js`. Edit these files to change what the demo shows — no backend is involved.

| File | Simulates |
|---|---|
| `nodes.json` | List of available exit nodes |
| `select_exit.json` | Selected exit node and session |
| `status.json` | Network health |
| `spn_provision.json` | Connection credentials (fake values) |

## Project structure

```text
neurospn/
├── public/               Static assets and icons
├── src/
│   ├── data/             JSON fixtures (simulated network)
│   └── utils/api.js      Stubbed client API layer
├── extension.config.js   Extension build configuration
└── package.json
```

## Related projects

- **[NeuroNode](https://github.com/Neuronus-Computing/neuronode-demo)** — share your connection, earn NCNC, supply exits to NeuroSPN
- **[Neuronus Computing](https://neuronus.net/)** — the full ecosystem

## Security

Found a security issue? Please report it privately to <!-- TODO: security contact --> instead of opening a public issue.

## License

Licensed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for the full text.

Copyright © 2026 Neuronus Computing.

You may use, copy, change and share this code, including for commercial use, under the terms of the license.

**Names and logos are not included.** "Neuronus", "NeuroSPN", "NeuroNode", "NeuroBrowser" and their logos are trademarks of Neuronus Computing. The license does not give permission to use them (section 6 of the license). If you publish a modified version, give it a different name and logo.
