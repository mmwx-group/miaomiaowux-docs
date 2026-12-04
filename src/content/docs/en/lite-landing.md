---
title: "Lite landing"
description: "A server that is only used as a relay's exit does not need the full Agent and Xray: install the ~9 MB meow-probe, and the relay sends traffic out through it over a reverse tunnel — TCP via the system sshd, UDP via meow-probe. How it works, prerequisites, steps and troubleshooting"
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

Some servers are only ever used as landing exits: home broadband lines, NAT VPSes, 128 MB boxes. Installing the full Agent and Xray on them, creating nodes and wiring forwards costs memory and effort. **Lite landing** installs a single small program, `meow-probe`, on the machine — no Xray, no nodes. The relay server hands user traffic to it over a [reverse tunnel](/docs/en/reverse-tunnel) and it leaves through the landing machine's network.

Lite landing is an admin feature. Like a [monitor-only server](/docs/en/remote-servers#monitor-only-servers) it **uses one licensed server slot**.

## How it works

```
user ──▶ node on the relay ──route picks the landing──┬─ TCP: SSH outbound ───┐
                                                      └─ UDP: SOCKS outbound ─┤
                                                                              ▼
                                  WireGuard reverse tunnel (dialled by the landing, kept alive)
                                                                              │
                                     ┌────────────────────────────────────────┴──┐
                                     ▼                                           ▼
                          landing's system sshd (TCP)            meow-probe UDP relay
                                     └────────────────▶ internet ◀──────────────┘
```

| Part | What it does |
| --- | --- |
| Reverse tunnel | The landing dials the relay, so machines behind NAT work too; the landing opens no inbound ports |
| TCP | The relay's Xray uses an SSH outbound through the tunnel to the landing's **own sshd**, which connects to the destination |
| UDP | SSH can only forward TCP, so UDP takes another path: `meow-probe` serves a UDP-only SOCKS5 on the tunnel address and the relay uses a SOCKS outbound |
| Outbounds | The relay gets two outbounds, `land-<id>-tcp` and `land-<id>-udp`; every route pointing at the landing is split into a TCP rule and a UDP rule automatically |

No nodes exist on the landing machine; user credentials, traffic accounting and speed limits all live on the relay's nodes.

### The SSH account on the landing

`meow-probe` does not touch `sshd_config`. Each relay that uses the machine gets a dedicated system account `meow-relay-<relay id>`, restricted entirely through its `authorized_keys` line:

```
from="<relay tunnel address>",restrict,port-forwarding ssh-ed25519 AAAA… meow-relay-12
```

- **Tunnel only**: the key is useless from the public internet
- **Port forwarding only**: no shell, no remote forwarding
- The account has a `nologin` shell and no password; deleting the landing revokes the account and key and drops live sessions

## Prerequisites

- Master v0.6.4-beta.17+; `meow-probe` 1.3.9-beta.9+ on the landing (the install command installs the latest)
- Landing: Linux (amd64 / arm64) with systemd and root; OpenSSH server 7.2+ (the installer installs one if missing), `AllowTcpForwarding` not disabled, `sshd` listening on all addresses
- Relay: embedded Xray mode, Agent 1.3.5+ (for the SSH outbound), online
- The relay's tunnel UDP port (from 51820 by default) must be open in its firewall / security group, as for any reverse tunnel

## Steps

### 1. Add the lite landing server

"Servers → Add server", choose mode **Lite landing**, and run the install command on the landing machine. The installer only:

- downloads `meow-probe`, verifies it with the release key and installs it to `/usr/local/bin/meow-probe`
- writes `/etc/meow-probe/config.yaml` and registers `meow-probe.service`
- leaves sshd's config alone, installs no Xray / Nginx and opens no public ports

It then appears in the server list like a monitor-only server, tagged "Lite · landing", with online status, speed, NIC traffic and system metrics.

### 2. Add the landing on the relay

In the relay's action menu open **Landing servers → Add landing** and pick the lite server. The dialog first shows the landing's sshd check; any problem (for example TCP forwarding disabled) is listed — fix it before adding.

"Who uses this exit":

- **All nodes on this relay**: two rules are appended to the relay's routing, so traffic not matched by another rule leaves through the landing
- **Decide later**: pick it in a node's "designated outbound" afterwards

"Create and test" builds the reverse tunnel, generates the SSH key and the UDP relay credentials, creates the account on the landing and adds the two outbounds on the relay — rolled back as a whole if any step fails. It finishes with an outbound test through the SSH outbound; the tunnel needs a few seconds to handshake, so a failed test right after creation is often fine — check the status in the list a bit later.

### 3. Send a node through the landing

In node management, the "designated outbound" menu of a node on the relay has a "Lite landing" group; pick it. That node's TCP goes through the SSH outbound and its UDP through the SOCKS outbound, transparently to users.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| "sshd unusable" when adding | Check the landing's `sshd_config`: `AllowTcpForwarding` must not be `no`, `AllowUsers` must allow `meow-relay-*`, `ListenAddress` must not be a single public address |
| Landing stuck at "handshaking" | The relay's tunnel UDP port is blocked, or the landing cannot reach the relay — same as reverse tunnel troubleshooting |
| TCP works, UDP does not | Check "UDP relay" readiness in the landing list; right after the tunnel comes up it retries binding within seconds |
| Landing reports "no valid license lease, landing paused" | A lite landing takes a license server slot: make sure the master's license is valid and this server is within the slot count. Landing reopens automatically once the lease is back, no need to re-add it |
| Landing OS reinstalled | Run the install command again. When `meow-probe` reconnects it reports the new sshd host key and the relay's SSH outbound is updated automatically |

## Limits

- A lite landing cannot host nodes and cannot join forward groups or MeowNest
- Shared (federated) servers cannot act as the relay for a lite landing yet
- One SSH connection carries all TCP connections from that relay through the landing, so they slow each other down on lossy links; TCP is encrypted twice (SSH + WireGuard), so CPU becomes the bottleneck first on small machines
- To turn a server running the full Agent into a lite landing: delete the server and add it again as a lite landing (the installer disables the old `mmw-agent`)
