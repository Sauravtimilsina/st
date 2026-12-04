/* Edit this file to update the whole site. No HTML changes needed.
   Add an item to any list below and it appears automatically. */
window.SITE = {
  name: "Saurav Timilsina",
  roles: ["Network & infrastructure support", "Cyber Threat Intelligence student", "Future SOC and threat analyst"],
  about: [
    "I'm a hands-on IT professional who started with routers and switches and followed the traffic into security. I like finding why something is broken, fixing it properly, and writing down what I did so the next person doesn't have to guess.",
    "I finished a BSc (Hons) in Computer Networking & IT Security with London Metropolitan University at Islington College, and I'm now studying an MSc in IT specialising in Cyber Threat Intelligence. Outside class I practise on TryHackMe and the Cisco Networking Academy."
  ],
  facts: [
    { k: "Based in", v: "Kathmandu, Nepal" },
    { k: "Studying", v: "MSc IT, Cyber Threat Intelligence" },
    { k: "Focus", v: "Networking, defence, threat intel" }
  ],
  // Fill in a link to show it on the site. Leave "" to hide it.
  links: { github: "https://github.com/Sauravtimilsina", linkedin: "https://www.linkedin.com/in/sauravtimilsina01/", credly: "https://www.credly.com/users/sauravtimilsina01", tryhackme: "" },
  // Put a CV file WITHOUT your phone/email in the site folder, then set e.g. "/Saurav_Timilsina_CV.pdf"
  cv: "",
  news: [
    { when: "Dec 2026", text: "Added five interactive labs: network, SOC analysis, subnetting, cryptography and packet analysis." },
    { when: "Dec 2026", text: "Launched this website, with more write-ups and projects on the way." },
    { when: "Jun 2026", text: "Started as Network and Infrastructure Support at Tech Bucket, Kathmandu." },
    { when: "2026", text: "Started the MSc IT in Cyber Threat Intelligence at Islington College." },
    { when: "2026", text: "Completed the BSc (Hons) in Computer Networking & IT Security." },
    { when: "Sep 2025", text: "Earned the Operational Cyber Security: Detection, Prevention, and Response certificate." }
  ],
  services: [
    { title: "Network setup and troubleshooting", desc: "Switches, routers, access points, VLANs, DHCP and DNS configured, tested and documented." },
    { title: "Firewalls and VPN", desc: "Firewall configuration and VPN setups for secure remote and site connectivity." },
    { title: "Monitoring and uptime", desc: "Watching network infrastructure so faults are found and fixed before users feel them." },
    { title: "Field and remote support", desc: "Installations, fault diagnosis and clear records of what was done and why." },
    { title: "Cloud fundamentals on AWS", desc: "Coursework completed in cloud foundations, security, operations and architecting." },
    { title: "Secure application building", desc: "Encryption, OTP login and integrity checks, as in my blockchain-inspired file sharing project." }
  ],
  now: [
    { k: "Studying", v: "MSc IT, Cyber Threat Intelligence" },
    { k: "Practising", v: "TryHackMe rooms and Cisco Networking Academy labs" },
    { k: "Building", v: "This site, growing with write-ups and projects" },
    { k: "Looking for", v: "Network, SOC and threat intelligence roles" }
  ],
  roadmap: [
    { when: "Now", title: "Complete the MSc in Cyber Threat Intelligence", desc: "Studying how threats are tracked, analysed and turned into useful intelligence for defenders." },
    { when: "Alongside", title: "Build hands-on security practice", desc: "TryHackMe rooms, Cisco labs and Splunk practice to turn theory into real detection and response skills." },
    { when: "Goal", title: "Work as a cybersecurity or IT operations specialist", desc: "A role where I can keep networks reliable, spot threats early and keep learning." }
  ],
  labs: [
    { title: "Network lab", href: "/network-lab.html", desc: "Follow packets through VLANs, a router, a NAT firewall and the Internet. Step through ARP, DHCP, DNS and TLS 1.3 while an inspector shows every header change.", tags: ["ARP", "DHCP", "VLAN", "NAT", "DNS", "TLS 1.3"] },
    { title: "SOC analysis lab", href: "/soc-lab.html", desc: "Triage five realistic alerts. Read logs, pin evidence, check indicators, map to MITRE ATT&CK, pick a verdict and response, then export an incident report.", tags: ["Triage", "MITRE ATT&CK", "Log analysis", "Reporting"] },
    { title: "Subnet lab", href: "/subnet-lab.html", desc: "A subnet calculator with a binary view, a VLSM planner, and endless practice questions with instant feedback.", tags: ["CIDR", "VLSM", "Binary", "IPv4"] },
    { title: "Crypto lab", href: "/crypto-lab.html", desc: "Hash text, see the avalanche effect, authenticate with HMAC and encrypt with AES-256-GCM. It runs in your browser and nothing is sent anywhere.", tags: ["SHA-256", "HMAC", "AES-256-GCM", "PBKDF2"] },
    { title: "Packet analysis lab", href: "/packet-lab.html", desc: "Read simulated Wireshark captures, apply display filters and answer questions about a cleartext login, a port scan and DNS tunnelling.", tags: ["Wireshark", "Filters", "TCP flags", "DNS"] }
  ],
  education: [
    { title: "MSc IT, Cyber Threat Intelligence", org: "Islington College, London Metropolitan University", when: "2026 to present" },
    { title: "BSc (Hons) Computer Networking & IT Security", org: "Islington College, London Metropolitan University", when: "Completed 2026" }
  ],
  experience: [
    { when: "Jun 2026 to present", role: "Network and Infrastructure Support", org: "Tech Bucket Pvt. Ltd., Kathmandu", points: [
      "Configured and managed network switches and firewalls.",
      "Installed, configured and troubleshot routers, switches, access points and firewalls, on site and remotely.",
      "Monitored infrastructure to keep availability high.",
      "Assisted with LAN/WAN, VLAN, DHCP, DNS and VPN setups." ] },
    { when: "Aug 2025 to Nov 2025", role: "IT Field Support", org: "Classic Tech Pvt. Ltd., Kathmandu", points: [
      "Diagnosed and resolved customer internet and networking issues.",
      "Handled installations and device retrieval visits, and documented every cash transaction to company policy.",
      "Kept accurate records of troubleshooting and escalated complex faults to technical teams." ] }
  ],
  projects: [
    { title: "This website", featured: true, desc: "Hardened static site on Cloudflare: strict content security policy, HSTS, no third-party scripts or trackers, and contact details kept on the server, outside the code. Content is driven from one data file so it grows without code changes.", tags: ["Cloudflare Pages", "CSP", "HSTS", "JavaScript", "CSS"] },
    { title: "Secure File Sharing Using Blockchain", url: "https://github.com/Sauravtimilsina/File-Sharing-Using-Blockchain", featured: true, desc: "A file sharing system with OTP authentication, AES-256 encryption and SHA-256 hashing. Blockchain-inspired verification detects tampering and checks file integrity.", tags: ["MongoDB", "Express", "React", "Node.js"] },
    { title: "Smart Farm", url: "https://github.com/Sauravtimilsina/Smart-Farm-IoT-Based-Agriculture-System-", desc: "Arduino and DHT11 sensors that start irrigation based on environmental conditions, with no cloud dependency.", tags: ["Arduino", "Embedded C"] },
    { title: "Land Rental Management", url: "https://github.com/Sauravtimilsina/land-rental-system", desc: "Console system with automated billing and rental tracking using file handling.", tags: ["Python"] },
    { title: "Teacher Management", url: "https://github.com/Sauravtimilsina/Teacher-Management-System", desc: "Object-oriented app managing salary and performance records in modular code.", tags: ["Java"] }
  ],
  skills: [
    { group: "Networking", items: ["Routing & switching", "LAN/WAN", "VLAN", "DHCP", "DNS", "VPN", "Firewalls", "Access points"] },
    { group: "Security tools", items: ["Wireshark", "Burp Suite", "Hydra", "Splunk (basic)"] },
    { group: "Cloud", items: ["AWS Foundations", "AWS Security", "AWS Operations", "AWS Architecting"] },
    { group: "Code", items: ["Python", "Java", "JavaScript", "HTML", "CSS"] },
    { group: "Systems", items: ["Windows", "Linux (basic)", "System installation & maintenance"] },
    { group: "Working style", items: ["Clear communication", "Teamwork", "Problem-solving", "Adaptability", "Time management"] }
  ],
  certs: [
    { name: "Operational Cyber Security: Detection, Prevention, and Response", when: "Sep 2025", url: "https://certificate.islingtoncollege.edu.np/certificate/share/ICKNT4A230219HPKHJ" },
    { name: "TryHackMe Pre-Security", when: "Jun 2025", url: "https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-PX2YBSMQN1.pdf" },
    { name: "AWS Academy Cloud Operations", when: "Mar 2025", url: "https://www.credly.com/badges/b16d5e8c-d2bc-491c-99bf-ced21452b7a8" },
    { name: "AWS Academy Cloud Architecting", when: "Mar 2025", url: "https://www.credly.com/badges/e3871c4a-e38c-4936-90ab-d9b679236513" },
    { name: "AWS Academy Cloud Security Foundations", when: "Mar 2025", url: "https://www.credly.com/badges/6f92bbf6-7970-451e-803e-007b1f742e6c" },
    { name: "AWS Academy Cloud Foundations", when: "Mar 2025", url: "https://www.credly.com/badges/b369f64b-2175-4328-bc08-fbc3708c8d9b/public_url" },
    { name: "Cisco Networking Devices and Basic Configuration", when: "Jan 2025", url: "https://www.credly.com/badges/4b31e289-6954-42c0-a73f-ef2c4cc92ff6/public_url" },
    { name: "Cisco Networking Basics", when: "Jan 2025", url: "https://www.credly.com/badges/c1b044ba-2247-4af6-bffd-2b12dada0ca9/public_url" },
    { name: "Cisco Introduction to Cybersecurity", when: "Dec 2024", url: "https://www.credly.com/badges/914f0047-8ccf-49f8-bdcc-b3b8226dfa0b/public_url" }
  ],
  // Add write-ups here: { title: "...", date: "Dec 2026", summary: "...", url: "https://..." }
  posts: []
};
