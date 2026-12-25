/* Every case becomes a page at /work/<id>/. `flow` draws its diagram: one array per stage, up to three boxes each. */
export const WORK = [
  {
    id: "ai-engineering",
    title: "AI architecture",
    summary: "Agents, context platforms and AI native delivery.",
    items: [
      {
        id: "enterprise-context-platform",
        title: "Enterprise Context Platform for AI Agents",
        period: "2025 to Present",
        status: "In Production",
        role: "AI Architect",
        problem: "AI coding, product and reliability agents make avoidable mistakes when they lack trusted, governed knowledge of organizational code, decisions and processes.",
        approach: "Treats organizational knowledge like code. Curated single-claim notes live in Git and pass through human pull-request review, while an ingestion agent maintains a rebuildable graph and vector index with three-layer provenance and veracity tiers.",
        architecture: "Kubernetes on AWS, PostgreSQL with pgvector, Kafka queues, managed cache, enterprise LLM gateway, Model Context Protocol (MCP), REST and CLI interfaces and enterprise identity.",
        outcome: "Guided from design and AWS versus Google Cloud placement evaluation through enterprise architecture approval into production, now onboarding multiple business units.",
        tags: [
          "Agentic AI",
          "Context Engineering",
          "Knowledge Graph",
          "pgvector",
          "MCP"
        ],
        flow: [
          [
            "Code",
            "Decisions",
            "Processes"
          ],
          [
            "Curated notes in Git"
          ],
          [
            "Human pull request review"
          ],
          [
            "Ingestion agent"
          ],
          [
            "Knowledge graph",
            "Vector index"
          ],
          [
            "MCP",
            "REST",
            "CLI"
          ]
        ]
      },
      {
        id: "agentic-finops",
        title: "Agentic FinOps Reserved Capacity Validation",
        period: "2025 to 2026",
        status: "In Production",
        role: "Solution Architect",
        problem: "Validating cloud reserved capacity recommendations across many cloud accounts required slow, manual and repetitive review cycles.",
        approach: "Multi-phase LLM validation pipeline pairing deterministic FinOps rules (accept, reject or defer) with clear written rationales analysts can audit and trust.",
        architecture: "Kubernetes worker on the internal FinOps portal consuming SQS queues, autoscaling on Datadog queue depth metrics and calling Gemini models via the enterprise LLM gateway.",
        outcome: "Reduced a core cloud cost validation workflow from about three weeks to about three hours.",
        tags: [
          "Multi-Agent",
          "FinOps",
          "Gemini",
          "Kubernetes",
          "AWS SQS"
        ],
        flow: [
          [
            "Capacity recommendations"
          ],
          [
            "SQS queue"
          ],
          [
            "Rules check",
            "LLM review"
          ],
          [
            "Accept, reject or defer"
          ],
          [
            "Written rationale for the analyst"
          ]
        ]
      },
      {
        id: "ai-native-sdlc",
        title: "AI-Native SDLC and Developer Tools Strategy",
        period: "2024 to Present",
        status: "Ongoing",
        role: "AI Architect and Strategy Lead",
        problem: "Large engineering organizations need clarity on which AI tools fit each persona, how to govern them safely and how to attribute real lifecycle productivity gains.",
        approach: "Ran GitHub Copilot and Atlassian Rovo governance, evaluated Cursor, Windsurf, Claude Code and ChatGPT Enterprise by persona and researched telemetry-based productivity attribution.",
        architecture: "Governed agentic architecture, enterprise developer context layer, enterprise AI services, security by design and AI observability.",
        outcome: "Established the AI-native delivery strategy grounded in a clear belief: strong models need a few good tools and trusted context rather than heavy scaffolding.",
        tags: [
          "AI-Native SDLC",
          "Developer Productivity",
          "Governance",
          "Evaluation"
        ],
        flow: [
          [
            "Engineering personas"
          ],
          [
            "Tool evaluation",
            "Governance"
          ],
          [
            "Developer context layer"
          ],
          [
            "AI native delivery"
          ],
          [
            "Telemetry"
          ]
        ]
      },
      {
        id: "agentic-deployment",
        title: "Agentic Kubernetes Deployment Architecture",
        period: "2025 to 2026",
        status: "Architecture Design",
        role: "Solution Architect",
        problem: "Enabling AI agents to assist Kubernetes deployments without compromising least-privilege security, change control or auditability.",
        approach: "Four cooperating agents (orchestrator, deployment, tracking and diagnostic) delegating identity through OAuth token exchange (RFC 8693), OPA or Cedar policy enforcement and ServiceNow change validation.",
        architecture: "Multi-agent MCP servers integrated with the shared Kubernetes delivery platform and cloud audit log correlation.",
        outcome: "Delivered complete architecture diagrams, security design and MCP server specifications.",
        tags: [
          "Multi-Agent",
          "RFC 8693",
          "OPA and Cedar",
          "DevSecOps",
          "Kubernetes"
        ],
        flow: [
          [
            "Engineer"
          ],
          [
            "Orchestrator agent"
          ],
          [
            "Deployment agent",
            "Tracking agent",
            "Diagnostic agent"
          ],
          [
            "Policy check",
            "Change validation"
          ],
          [
            "Kubernetes platform"
          ],
          [
            "Audit log"
          ]
        ]
      },
      {
        id: "next-gen-cicd",
        title: "Next-Generation CI/CD and Ephemeral Agent Sandboxes",
        period: "2026 to Present",
        status: "Research and Design",
        role: "Lead Architect",
        problem: "Shared GitOps platforms designed for human-paced delivery must adapt to AI-paced change volumes, on-demand ephemeral environments and safe agent execution sandboxes.",
        approach: "Reuses proven platform components (Karpenter, KEDA and Kyverno) with zero licence cost open-source tooling and a gradual non-disruptive migration path.",
        architecture: "Dedicated platform-managed Kubernetes cluster preserving GitOps principles.",
        outcome: "Defined target architecture, total cost comparison and safe customer migration strategy.",
        tags: [
          "Platform Engineering",
          "GitOps",
          "Kubernetes",
          "Agent Sandboxes"
        ],
        flow: [
          [
            "Engineers",
            "AI agents"
          ],
          [
            "GitOps"
          ],
          [
            "Platform managed cluster"
          ],
          [
            "On demand environments",
            "Agent sandboxes"
          ]
        ]
      },
      {
        id: "ai-sre",
        title: "AI SRE Incident Investigation",
        period: "2026",
        status: "Approved",
        role: "Architecture Review Lead",
        problem: "Reliability engineers and developers lose critical time correlating scattered telemetry signals during production incidents.",
        approach: "Reviewed solution architecture, re-architected for developer and quality engineer personas and prepared the STRIDE threat model and enterprise architecture approval package.",
        architecture: "Agentic root cause analysis workflow routed behind the enterprise LLM gateway.",
        outcome: "Completed architecture verdict and enterprise security approval package.",
        tags: [
          "AIOps",
          "SRE",
          "Root Cause Analysis",
          "STRIDE"
        ],
        flow: [
          [
            "Production incident"
          ],
          [
            "Scattered telemetry"
          ],
          [
            "Root cause agent"
          ],
          [
            "LLM gateway"
          ],
          [
            "Findings for the engineer"
          ]
        ]
      },
      {
        id: "llm-gateway",
        title: "Enterprise LLM Gateway Integration",
        period: "2025 to 2026",
        status: "In Production",
        role: "Architect",
        problem: "Enterprise agentic workloads hit gateway rate limits and required accurate context-caching cost models.",
        approach: "Collaborated across product, Apigee gateway and platform teams to align Vertex AI quotas and verify cached token pricing behaviour.",
        architecture: "Apigee-based enterprise LLM gateway routing to Google Cloud Vertex AI with multi-provider roadmap.",
        outcome: "Unblocked production enterprise agent capacity and improved financial forecasting.",
        tags: [
          "LLM Gateway",
          "Apigee",
          "Vertex AI",
          "Caching"
        ],
        flow: [
          [
            "Agent workloads"
          ],
          [
            "Apigee LLM gateway"
          ],
          [
            "Quotas",
            "Context caching"
          ],
          [
            "Vertex AI"
          ]
        ]
      },
      {
        id: "rag-knowledge",
        title: "RAG Enterprise Knowledge Platform",
        period: "2023 to 2024",
        status: "Delivered",
        role: "Team Builder and Solution Lead",
        problem: "Establishing a systems integrator's first internal AI engineering capability and enterprise knowledge product.",
        approach: "Built and led the internal AI engineering team at Just In Time Technologies and took a Retrieval-Augmented Generation (RAG) knowledge platform from concept into development.",
        architecture: "Document ingestion, vector retrieval and LLM synthesis pipeline.",
        outcome: "Created the company's first dedicated AI engineering practice.",
        tags: [
          "RAG",
          "LLM",
          "Team Building"
        ],
        flow: [
          [
            "Documents"
          ],
          [
            "Ingestion"
          ],
          [
            "Vector retrieval"
          ],
          [
            "LLM synthesis"
          ],
          [
            "Answer"
          ]
        ]
      }
    ]
  },
  {
    id: "enterprise-strategy",
    title: "Enterprise strategy",
    summary: "Governance, cost, security and adoption.",
    items: [
      {
        id: "token-economy",
        title: "Token Economy AI Spend Governance",
        period: "2026",
        status: "Phase 1",
        role: "Architect and Programme Designer",
        problem: "Enterprise AI spend enters from developer agents, internal applications and AI-priced SaaS, making central visibility and attribution difficult.",
        approach: "Phased governance programme channelling developer tool telemetry and LLM gateway usage into the central FinOps portal for business-unit attribution and unit economics.",
        architecture: "Central telemetry pipelines, LLM gateway metering and FinOps governance views.",
        outcome: "Launched Phase 1 for developer agents with an executive cost governance model.",
        tags: [
          "FinOps",
          "AI Governance",
          "Unit Economics",
          "Token Economics"
        ],
        flow: [
          [
            "Developer agents",
            "Internal applications",
            "AI priced SaaS"
          ],
          [
            "Usage telemetry",
            "LLM gateway metering"
          ],
          [
            "Central FinOps portal"
          ],
          [
            "Business unit attribution",
            "Unit economics"
          ]
        ]
      },
      {
        id: "billing-threat-models",
        title: "AI Coding Tool Billing and STRIDE Threat Models",
        period: "2026",
        status: "Completed",
        role: "Lead Analyst and Architect",
        problem: "Moving from request-based to token-based AI coding billing and introducing autonomous CLI agents creates both budget volatility and new security trust boundaries.",
        approach: "Modelled token cost scenarios across model tiers and authored STRIDE threat models, data-flow analyses and enterprise architecture approval packages.",
        architecture: "Trust-boundary controls, budget guardrails and usage-based billing attribution.",
        outcome: "Informed leadership budget decisions and enterprise usage-based billing design.",
        tags: [
          "STRIDE",
          "Cost Modelling",
          "Security",
          "AI Governance"
        ],
        flow: [
          [
            "Billing change",
            "CLI agents"
          ],
          [
            "Cost scenarios",
            "STRIDE threat models"
          ],
          [
            "Budget guardrails",
            "Trust boundaries"
          ],
          [
            "Leadership decision"
          ]
        ]
      },
      {
        id: "ai-fluency",
        title: "AI Fluency Enablement Programme",
        period: "2026 to 2027",
        status: "Running",
        role: "Programme Lead",
        problem: "Providing AI tools alone does not create confident, safe or consistent engineering adoption.",
        approach: "Structured four workstreams (Builder Labs, Toil Reduction, Adoption and Champions, Tools and Measurement) backed by persona learning plans and telemetry rather than perception.",
        architecture: "Organization-wide enablement programme across Platform Engineering.",
        outcome: "Active across Platform Engineering with dedicated workstream owners.",
        tags: [
          "Adoption",
          "Upskilling",
          "Change Leadership"
        ],
        flow: [
          [
            "Learning plans by persona"
          ],
          [
            "Builder Labs",
            "Toil Reduction",
            "Champions"
          ],
          [
            "Daily practice"
          ],
          [
            "Telemetry, not perception"
          ]
        ]
      },
      {
        id: "agent-benchmarking",
        title: "AI Coding Agent Governance Benchmarking",
        period: "2026",
        status: "Completed",
        role: "Evaluator and Architect",
        problem: "Determining whether heavy open-source agent instruction frameworks genuinely improve outcomes over native repository rulesets.",
        approach: "Benchmarked separately across project initialization, feature development and bug fixing, and proposed layered repository rulesets with automated scanning.",
        architecture: "Repository rulesets, agent instruction files and automated protection checks.",
        outcome: "Delivered evidence-based recommendations to engineering leadership.",
        tags: [
          "Benchmarking",
          "Agent Frameworks",
          "Open Source"
        ],
        flow: [
          [
            "Native rulesets",
            "Agent frameworks"
          ],
          [
            "Project setup",
            "Feature work",
            "Bug fixing"
          ],
          [
            "Evidence"
          ],
          [
            "Layered repository rulesets"
          ]
        ]
      },
      {
        id: "tiny-teams",
        title: "AI-Native Tiny Teams Operating Model",
        period: "2026",
        status: "Strategy",
        role: "Author",
        problem: "Designing small, high-leverage AI-native engineering pods within Platform Engineering.",
        approach: "Proposed sizing pods according to platform maturity rather than fixed headcount mandates.",
        architecture: "Operating model aligning platform readiness, AI tooling and team autonomy.",
        outcome: "Authored the implementation plan for Platform Engineering leadership.",
        tags: [
          "Operating Model",
          "Strategy",
          "Platform Maturity"
        ],
        flow: [
          [
            "Platform maturity"
          ],
          [
            "AI tooling",
            "Team autonomy"
          ],
          [
            "Pod size"
          ]
        ]
      }
    ]
  },
  {
    id: "telecom-networks",
    title: "Telecom and networks",
    summary: "Eight years of carrier networks, 5G and national systems.",
    items: [
      {
        id: "telco-solutions-portfolio",
        title: "End-to-End Telco Solutions Portfolio",
        period: "2022 to 2024",
        status: "Practice Lead",
        role: "Consultant Architect, Just In Time Technologies",
        problem: "Building a comprehensive telecom systems-integration practice and presales function from the ground up.",
        approach: "Owned strategy, vendor management, technology research and engineering leadership across Radio (Open RAN), Transport, Core, OSS and BSS inventory, Telco API Gateways, CPaaS, Mobile Number Portability, Fibre Planning and 5G Synchronization Testing.",
        architecture: "End-to-end carrier portfolio serving telecom operators and the national regulator.",
        outcome: "Built a full-domain telecom presales practice engaging C-level operators and global vendors.",
        tags: [
          "Open RAN",
          "OSS and BSS",
          "CPaaS",
          "MNP",
          "5G Sync",
          "Presales"
        ],
        flow: [
          [
            "Radio",
            "Transport",
            "Core"
          ],
          [
            "OSS and BSS",
            "API gateways",
            "CPaaS"
          ],
          [
            "Solution architecture"
          ],
          [
            "Operators",
            "Regulator"
          ]
        ]
      },
      {
        id: "trcsl-imei",
        title: "National IMEI Verification System (TRCSL)",
        period: "2023 to 2024",
        status: "Awarded",
        role: "RFP and Business Analysis Lead",
        problem: "Delivering Sri Lanka's national device IMEI verification and type approval system for the telecom regulator.",
        approach: "Led regulatory business analysis, requirements engineering and end-to-end RFP proposal response.",
        architecture: "National-scale regulatory verification and telecom operator integration.",
        outcome: "Won the national Telecommunications Regulatory Commission of Sri Lanka tender.",
        tags: [
          "TRCSL",
          "RFP Lead",
          "Business Analysis",
          "Government"
        ],
        flow: [
          [
            "Imported devices"
          ],
          [
            "IMEI verification",
            "Type approval"
          ],
          [
            "National registry"
          ],
          [
            "Telecom operators"
          ]
        ]
      },
      {
        id: "network-test-measurement",
        title: "Network Test and Measurement Programme",
        period: "2017 to 2019",
        status: "Deployed",
        role: "RFI/RFP Author and Selection Lead, Dialog Axiata",
        problem: "Establishing trusted end-to-end verification across network layers, core load capacity and system security.",
        approach: "Authored the RFI and RFP, evaluated global vendors and selected test systems covering Layer 2 and 3 network testing, Layer 4 to 7 applications, core load generation, vulnerability assessment and NFVI / 5G core testing with UE emulation.",
        architecture: "Carrier-grade multi-layer test, load, security and 5G core UE emulation platform.",
        outcome: "Delivered operator-wide acceptance testing capability from procurement to production.",
        tags: [
          "L2 to L7 Testing",
          "Load Testing",
          "Security Testing",
          "NFVI",
          "5G Core"
        ],
        flow: [
          [
            "RFI and RFP"
          ],
          [
            "Vendor evaluation"
          ],
          [
            "Layer 2 to 7 tests",
            "Load and security",
            "5G core emulation"
          ],
          [
            "Acceptance testing"
          ]
        ]
      },
      {
        id: "sdwan-ucpe",
        title: "Enterprise SD-WAN and uCPE Platform",
        period: "2018 to 2022",
        status: "Axiata Group RFP",
        role: "RFI/RFP Author and Architecture Contributor, Dialog Axiata",
        problem: "Modernizing enterprise branch connectivity with software-defined networking and virtualized customer premises equipment.",
        approach: "Authored the enterprise SD-WAN and uCPE RFI and RFP and contributed to the digital enterprise orchestration platform.",
        architecture: "Virtualized uCPE with centralized SD-WAN control and service orchestration.",
        outcome: "Adopted as the foundation for an Axiata Group-wide RFP.",
        tags: [
          "SD-WAN",
          "uCPE",
          "Service Orchestration",
          "RFP"
        ],
        flow: [
          [
            "Branch sites"
          ],
          [
            "Virtualized uCPE"
          ],
          [
            "SD-WAN control"
          ],
          [
            "Service orchestration"
          ]
        ]
      },
      {
        id: "sase-strategy",
        title: "SASE and Cloud Security Services Strategy",
        period: "2021 to 2022",
        status: "Strategy",
        role: "Strategy and Architecture, Dialog Axiata",
        problem: "Enterprise customers were moving to cloud and remote work, while branch security still assumed a fixed perimeter.",
        approach: "Researched SD-WAN, CASB, SWG, ZTNA, CIEM, CSPM and CWPP capabilities, ran proofs of concept with SASE vendors and prepared the RFI for SASE and CNAPP.",
        architecture: "SASE and SSE services layered on the enterprise SD-WAN foundation.",
        outcome: "Architected the service roadmap for a base of about 10,000 corporate clients.",
        tags: [
          "SASE",
          "SSE",
          "ZTNA",
          "CNAPP",
          "Roadmap"
        ],
        flow: [
          [
            "Branches",
            "Remote users"
          ],
          [
            "SD-WAN"
          ],
          [
            "Zero trust access",
            "Web and cloud security"
          ],
          [
            "Internet",
            "Cloud apps"
          ]
        ]
      },
      {
        id: "cloud-native-core",
        title: "Cloud Native Telco Core Roadmap",
        period: "2022",
        status: "Strategy",
        role: "Architecture Evaluation, Axiata Group project",
        problem: "Telco clouds built on network functions virtualization needed a clear path to cloud native infrastructure.",
        approach: "Evaluated cloud native stacks from telecom vendors and public cloud providers, along with disaggregated data centre SDN fabrics.",
        architecture: "Migration options from virtualized network functions to cloud native functions on a disaggregated fabric.",
        outcome: "Set out the migration options and future roadmap for cloud native adoption.",
        tags: [
          "Telco Cloud",
          "NFV",
          "Cloud Native",
          "Data Centre SDN"
        ],
        flow: [
          [
            "Virtualized functions"
          ],
          [
            "Vendor stacks",
            "Public cloud stacks"
          ],
          [
            "Migration options"
          ],
          [
            "Cloud native core"
          ]
        ]
      },
      {
        id: "ipmpls-5g",
        title: "IP/MPLS Softwarization and 5G Transport",
        period: "2018 to 2022",
        status: "Deployed",
        role: "Strategy and Research Engineer, Dialog Axiata",
        problem: "Preparing metro backhaul and core transport networks for 5G latency, slicing and precision timing.",
        approach: "Authored metro transport RFI/RFP and ran SR-MPLS, SRv6 and EVPN proofs of concept with Cisco, Huawei and other vendors alongside 5G synchronization and Multi-Access Edge Computing (MEC) strategy.",
        architecture: "Software-defined IP/MPLS transport with Segment Routing, EVPN and MEC.",
        outcome: "Defined the multi-year 5G transport architecture and vendor selection benchmarks.",
        tags: [
          "SRv6",
          "SR-MPLS",
          "EVPN",
          "5G Transport",
          "MEC",
          "SDN"
        ],
        flow: [
          [
            "Cell sites"
          ],
          [
            "Metro transport"
          ],
          [
            "Segment routing",
            "EVPN"
          ],
          [
            "Edge computing",
            "5G core"
          ]
        ]
      },
      {
        id: "network-orchestration",
        title: "Network Orchestration and Automation Research",
        period: "2019 to 2022",
        status: "Strategy",
        role: "Research and Strategy, Dialog Axiata",
        problem: "Automating multi-vendor transport operations end to end.",
        approach: "Researched SDN control, multi-vendor service orchestration and standards including MEF LSO and IETF ACTN, marking the bridge from carrier networks toward software and AI.",
        architecture: "Standards-based multi-domain transport orchestration.",
        outcome: "Directly informed metro RFPs, segment routing PoCs and 5G transport roadmaps.",
        tags: [
          "Orchestration",
          "Automation",
          "MEF LSO",
          "IETF ACTN"
        ],
        flow: [
          [
            "Service order"
          ],
          [
            "Service orchestrator"
          ],
          [
            "SDN controllers"
          ],
          [
            "Vendor A",
            "Vendor B",
            "Vendor C"
          ]
        ]
      },
      {
        id: "gpon-programme",
        title: "GPON Fixed Broadband Programme",
        period: "2016 to 2018",
        status: "Deployed",
        role: "Engineer, Dialog Axiata",
        problem: "Selecting carrier-grade fibre access platforms for nationwide fixed broadband rollout.",
        approach: "Evaluated Nokia, Huawei and ZTE GPON solutions through structured lab proofs of concept.",
        architecture: "Carrier-grade Gigabit Passive Optical Network.",
        outcome: "Built the evidence-first evaluation habit carried across every architecture role since.",
        tags: [
          "GPON",
          "Nokia",
          "Huawei",
          "ZTE",
          "Proof of Concept"
        ],
        flow: [
          [
            "Nokia",
            "Huawei",
            "ZTE"
          ],
          [
            "Lab proof of concept"
          ],
          [
            "Evidence"
          ],
          [
            "Platform selection"
          ]
        ]
      }
    ]
  }
];
