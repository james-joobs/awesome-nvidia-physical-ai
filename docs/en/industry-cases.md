# Industry case studies

[한국어](../ko/industry-cases.md) · [Search and filter on GitHub Pages](https://james-joobs.github.io/awesome-nvidia-physical-ai/industry-cases/)

See how companies use NVIDIA Physical AI in vehicles, factories, robots and field equipment. Each case links to the announcement or technical material and records the scope of the published work. The collection was reviewed on December 2, 2026.

[Autonomous driving and vehicle computing](#driving) · [Manufacturing, logistics and digital twins](#manufacturing) · [Robotics and world models](#robotics) · [Engineering and healthcare](#engineering) · [Agriculture and construction](#field)

<a name="driving"></a>

## Autonomous driving and vehicle computing

<!-- case: bosch-hyperion | driving | development | Hyperion, Halos, DRIVE AGX Thor -->
<a name="bosch-hyperion"></a>

### Bosch starts series development of an L4-ready vehicle computer with NVIDIA Hyperion

**Bosch Mobility**

Bosch is combining NVIDIA’s compute, sensor and safety platforms with its vehicle integration expertise to develop the Bosch ADAS Integration Platform automated.

**Published status.** Bosch is targeting a 2028 start of production for the computer. Customer vehicles and an on-road launch schedule were not disclosed.

![Bosch ADAS Integration Platform press image](../../site/public/industry-cases/bosch-adas-platform.webp)

[Picture: Bosch](https://www.bosch-press.com.br/pressportal/be/en/image-37125.html)

#### How the technology fits

Hyperion covers the reference sensor and compute architecture. Halos supplies a safety framework. Bosch’s contribution is product integration and industrial-scale supply of the onboard computer. The 2025 announcement named DRIVE AGX Thor for Bosch’s ADAS platform. The 2026 production-development notice did not identify onboard driving models or an OEM customer.

#### Workflow

1. Vehicle sensors → Hyperion
2. Halos safety foundation
3. Bosch vehicle computer

#### Official sources and media

- [Bosch Mobility](https://www.linkedin.com/posts/bosch-mobility_were-taking-the-next-step-in-our-collaboration-activity-7531052798998691840-x-cS)
- [Bosch’s DRIVE AGX Thor announcement](https://us.bosch-press.com/pressportal/us/en/press-release-28736.html)

#### Related hands-on work

- [DRIVE platform guide](nvidia-drive.md)

<!-- case: volvo-alpamayo | driving | development | Hyperion, Halos OS, Alpamayo Stack -->
<a name="volvo-alpamayo"></a>

### Volvo Cars selects Hyperion and Alpamayo for future automated driving

**Volvo Cars**

Volvo Cars plans to combine Hyperion, Halos OS and Alpamayo Stack with its own vehicle engineering and safety systems.

**Published status.** The announcement covers future Volvo cars and does not specify a vehicle-by-vehicle rollout.

#### Official sources and media

- [Volvo Cars](https://www.volvocars.com/intl/media/press-releases/6BDB4FC313366147/)

<!-- case: mercedes-drive-assist | driving | development | Hyperion, Halos, Alpamayo Stack, MB.OS -->
<a name="mercedes-drive-assist"></a>

### Mercedes-Benz prepares point-to-point driving assistance for Germany

**Mercedes-Benz**

MB.DRIVE ASSIST PRO combines navigation and driver assistance on a stack that includes MB.OS, Hyperion, Halos and Alpamayo.

**Published status.** Mercedes-Benz announced SAE Level 2 driver assistance, with ordering expected in Germany in the first half of 2027. Its L3 and L4 development is a separate program.

#### Official sources and media

- [Mercedes-Benz](https://media.mercedes-benz.com/en/article/a05b5ec5-ce60-48cc-95ba-8fab86012b48)

<!-- case: porsche-av-data-flywheel | driving | integration | Cosmos Data Factory, NuRec, Voxel51 FiftyOne, Microsoft Azure -->
<a name="porsche-av-data-flywheel"></a>

### Porsche builds an AV data flywheel to replay rare driving events

**Volkswagen Group · Porsche · CARIAD · Voxel51**

Porsche is leading a shared Volkswagen Group workflow that checks fleet recordings, reconstructs selected scenes with NuRec and uses Cosmos Data Factory to expand the scenarios available for regression tests.

**Published status.** The collaborators published an initial workflow. The announced reductions in repeated road testing and development time are projections.

![The repository’s Frankfurt RGB reconstruction exercise](../../site/public/showcase/reality-kitscenes-surround.jpg)

[Still from the community lab](labs/frankfurt-reality.md)

#### How the technology fits

FiftyOne is used to select relevant recordings and check calibration and camera–LiDAR synchronization. NuRec reconstructs selected scenes. Cosmos Data Factory can expand the test set, and teams can feed failures back into the next round of scenario selection. The shared pipeline runs on Microsoft Azure.

#### Workflow

1. Fleet recordings
2. Find and audit with FiftyOne
3. Reconstruct with NuRec and augment with Cosmos
4. Run regression tests

#### Official sources and media

- [Voxel51](https://voxel51.com/blog/volkswagen-physical-ai-data-flywheel)
- [NVIDIA at GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)
- [Voxel51’s reconstruction workflow and diagrams](https://voxel51.com/blog/av-simulation-data-pipeline)
- [Microsoft’s Azure integration notes](https://www.microsoft.com/en-us/microsoft-cloud/blog/mobility/automotive/2026/10/21/advancing-autonomous-vehicle-development-with-microsoft-nvidia-porsche-and-voxel51/)

#### Related hands-on work

- [Reconstruct Frankfurt from RGB images](labs/frankfurt-reality.md)
- [Evaluate a driving policy in AlpaSim](workflows/alpasim-closed-loop.md)

<!-- case: volkswagen-id-buzz | driving | demo | Hyperion, ID. Buzz AD -->
<a name="volkswagen-id-buzz"></a>

### Volkswagen showcases a Hyperion-based ID. Buzz AD platform

**Volkswagen Commercial Vehicles**

Volkswagen Commercial Vehicles showed an ID. Buzz AD vehicle platform built around a common Hyperion sensor and computing architecture for multiple autonomous driving systems.

**Published status.** The announcement covers the vehicle platform shown at GTC Berlin.

#### Official sources and media

- [NVIDIA · GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: bolt-lucid-robotaxi | driving | development | Hyperion, Alpamayo Stack -->
<a name="bolt-lucid-robotaxi"></a>

### Bolt and Lucid lay the groundwork for Europe’s next robotaxi fleets

**Bolt·Lucid**

Bolt selected Alpamayo Stack for a European robotaxi program starting with future Hyperion-based Lucid vehicles.

**Published status.** Madrid data collection is targeted for 2027 and remains subject to regulatory approval.

#### Official sources and media

- [NVIDIA · GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: einride-autonomous-freight | driving | development | Hyperion, Alpamayo, Halos, Cosmos -->
<a name="einride-autonomous-freight"></a>

### Einride brings Alpamayo into its next generation of autonomous freight trucks

**Einride**

Einride is building the next Einride Driver on Hyperion, using Alpamayo and Halos for its driving stack and Cosmos world models for development and validation.

**Published status.** Public-road introduction for the new configuration is targeted for the second half of 2027.

#### Official sources and media

- [Einride](https://www.einride.tech/press/3385407)
- [NVIDIA’s development and validation stack](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: nissan-wayve-robotaxi | driving | demo | Hyperion, Wayve AI Driver -->
<a name="nissan-wayve-robotaxi"></a>

### Nissan and Wayve show a Hyperion-powered robotaxi

**Nissan·Wayve**

Nissan and Wayve showed a vehicle pairing Wayve’s driving software with NVIDIA’s Hyperion architecture.

**Published status.** The vehicle was presented as part of a Level 4 development program.

#### Official sources and media

- [Wayve · Nissan](https://wayve.ai/press/wayve-nissan-robotaxi-gtc/)

<!-- case: stellantis-wayve-france | driving | development | Hyperion, Wayve AI Driver -->
<a name="stellantis-wayve-france"></a>

### Stellantis, Wayve and NVIDIA plan staged autonomous-vehicle trials in France

**Wayve·Stellantis**

The partners plan to combine Stellantis vehicles and Wayve driving software with NVIDIA technology for development and validation in France.

**Published status.** The partners announced a staged testing and deployment effort.

#### Official sources and media

- [Wayve · Stellantis](https://wayve.ai/press/wayve-stellantis-nvidia-collaborate-on-deployment-across-france/)

<!-- case: byd-hyperion | driving | development | Hyperion, DRIVE -->
<a name="byd-hyperion"></a>

### BYD builds its next Level 4 vehicle program on Hyperion

**BYD**

BYD is using the Hyperion compute and sensor reference architecture for a next-generation Level 4 vehicle program.

**Published status.** NVIDIA announced platform adoption and development.

#### Official sources and media

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: geely-hyperion | driving | development | Hyperion, DRIVE -->
<a name="geely-hyperion"></a>

### Geely selects Hyperion for its next-generation Level 4 program

**Geely**

Geely chose NVIDIA’s Hyperion production-ready compute and sensor architecture for a next-generation automated vehicle program.

**Published status.** NVIDIA announced platform adoption and development.

#### Official sources and media

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: isuzu-tier-iv-bus | driving | development | DRIVE AGX Thor, Hyperion -->
<a name="isuzu-tier-iv-bus"></a>

### Isuzu and TIER IV develop a Level 4 bus on DRIVE AGX Thor

**Isuzu·TIER IV**

The partners are using DRIVE AGX Thor, a component of Hyperion, to develop an autonomous bus.

**Published status.** The announced program is joint Level 4 bus development.

#### Official sources and media

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: uber-robotaxi | driving | development | DRIVE AV, Hyperion, Cosmos -->
<a name="uber-robotaxi"></a>

### Uber connects vehicle and autonomy developers for a global robotaxi network

**Uber**

Uber and NVIDIA are working with vehicle manufacturers and driving-stack developers on Hyperion-based robotaxis. A separate Cosmos data factory effort supports AV data curation.

**Published status.** Service availability and the driving software depend on the partner and market.

#### Official sources and media

- [NVIDIA · Uber](https://nvidianews.nvidia.com/news/nvidia-uber-robotaxi)

<!-- case: hyundai-kia-hyperion | driving | development | Hyperion, DRIVE, Motional -->
<a name="hyundai-kia-hyperion"></a>

### Hyundai Motor and Kia expand NVIDIA collaboration for driver assistance and robotaxis

**Hyundai Motor · Kia**

The group plans to combine vehicle fleet data and software-defined vehicle development with Hyperion and NVIDIA’s training, simulation and validation tools.

**Published status.** The program covers planned L2 and above features in selected vehicles and exploration of greater L4 cooperation with Motional.

#### Official sources and media

- [NVIDIA · Hyundai Motor Group](https://nvidianews.nvidia.com/news/hyundai-motor-kia-autonomous-driving)

<!-- case: kakao-mobility-kia | driving | development | Hyperion, DRIVE AGX Thor, Halos, Kia PBV -->
<a name="kakao-mobility-kia"></a>

### Kakao Mobility plans a Level 4 stack for Kia purpose-built vehicles

**Kakao Mobility · Kia**

Kakao Mobility plans to pair its driving software with Kia purpose-built vehicles, Hyperion, DRIVE AGX Thor and Halos.

**Published status.** The partners announced a development effort aimed at future mobility services in Korea.

#### Official sources and media

- [NVIDIA · AI Day Seoul](https://blogs.nvidia.com/blog/korea-physical-ai-ecosystem/)

<!-- case: aptiv-drive | driving | development | DRIVE, Hyperion -->
<a name="aptiv-drive"></a>

### Aptiv expands NVIDIA collaboration for highly automated driving

**Aptiv**

Aptiv is combining its vehicle software and sensor integration capabilities with the NVIDIA DRIVE platform.

**Published status.** The companies announced expanded development cooperation.

#### Official sources and media

- [Aptiv](https://ir.aptiv.com/news/news-details/2026/Aptiv-Expands-Collaboration-with-NVIDIA-to-Accelerate-Affordable-Highly-Automated-Driving/default.aspx)

<a name="manufacturing"></a>

## Manufacturing, logistics and digital twins

<!-- case: siemens-pcb-inspection | manufacturing | pilot | Cosmos Data Factory, Teamcenter, Process Preparation X, AOI -->
<a name="siemens-pcb-inspection"></a>

### Siemens trains PCB inspection with synthetic defects before boards are built

**Siemens**

Siemens uses PCB design data to build an assembly twin and generates normal and defective examples with Cosmos Data Factory for optical inspection preparation.

**Published status.** Siemens publicized testing at its Erlangen plant. The announcement did not quantify factory-wide deployment or yield improvement.

![Automated production line at Siemens’ Erlangen electronics factory](../../site/public/industry-cases/siemens-erlangen-line.webp)

[www.siemens.com/press](https://press.siemens.com/global/en/pressrelease/siemens-partners-nvidia-advance-ai-driven-autonomous-factories)

#### How the technology fits

Teamcenter provides the board design and bill of materials. Process Preparation X normalizes that information into an assembly twin. Generating inspection examples from the twin gives engineers images of missing or misplaced components before they have enough defective physical boards to study.

#### Workflow

1. PCB design and parts list
2. Digital twin in Process Preparation X
3. Cosmos normal and defect images
4. Prepare optical inspection

#### Official sources and media

- [Siemens](https://news.siemens.com/en-us/siemens-nvidia-pcba-digital-twin-factory/)
- [Siemens factory photographs and press briefing](https://press.siemens.com/global/en/pressrelease/siemens-partners-nvidia-advance-ai-driven-autonomous-factories)
- [NVIDIA’s PCB inspection demo video](https://www.youtube.com/watch?v=784YQBiZArk)

#### Related hands-on work

- [Inspect RGB, depth and masks from Replicator](labs/replicator-outputs.md)

<!-- case: pepsico-digital-twins | manufacturing | use | Omniverse, Siemens Digital Twin Composer -->
<a name="pepsico-digital-twins"></a>

### PepsiCo tests factory upgrades in digital twins before changing the floor

**PepsiCo**

PepsiCo uses Siemens Digital Twin Composer and NVIDIA Omniverse to recreate machinery, conveyors and operator routes and test proposed factory changes.

**Published status.** PepsiCo reported a 20% throughput increase in an initial deployment.

#### Official sources and media

- [PepsiCo](https://www.pepsico.com/en/newsroom/press-releases/2025/pepsico-announces-industry-first-ai-and-digital-twin-collaboration-with-siemens-and-nvidia)

<!-- case: bmw-virtual-factory | manufacturing | use | Omniverse, OpenUSD -->
<a name="bmw-virtual-factory"></a>

### BMW scales its Virtual Factory to plan production in 3D

**BMW Group**

BMW uses Omniverse-based virtual plants for layout planning, equipment review and coordination before changing production sites.

**Published status.** BMW reported use and expansion of the planning workflow.

#### Official sources and media

- [BMW Group · Virtual Factory](https://www.press.bmwgroup.com/global/article/detail/T0450699EN?forceSitePreference=DESKTOP)

<!-- case: bmw-figure-spartanburg | manufacturing | pilot | Figure 02, Figure 03, Isaac ecosystem -->
<a name="bmw-figure-spartanburg"></a>

### BMW puts Figure’s humanoid to work in Spartanburg body production

**BMW · Figure**

Figure 02 inserted sheet-metal components into fixtures. The separate Figure 03 project focuses on ordering parts for logistics work.

**Published status.** BMW says the Figure 02 trial supported production of more than 30,000 BMW X3 vehicles over roughly ten months.

#### How the technology fits

The Figure 02 trial tested whether a humanoid could pick up and place sheet metal without disrupting a running body shop. Figure 03 targets a different task in logistics. NVIDIA separately describes Figure’s use of accelerated computing and the Isaac ecosystem for robot development. BMW’s trial report does not name the deployed policy or GPU.

#### Official sources and media

- [BMW Group · Figure](https://www.press.bmwgroup.com/global/article/detail/T0458778EN?language=en)
- [BMW’s Figure 02 trial video](https://b.mw/Figure_02)
- [NVIDIA’s notes on the Figure development stack](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

#### Related hands-on work

- [Evaluate a GR00T pick-and-place rollout](labs/gr00t-placement.md)

<!-- case: kion-warehouse-twin | manufacturing | integration | Omniverse, Mega, Isaac Sim, NavVis -->
<a name="kion-warehouse-twin"></a>

### KION turns warehouse scans into test environments for logistics robots

**KION · NavVis**

KION and NavVis capture real facility geometry and use Omniverse, Mega and Isaac Sim to develop warehouse automation and robot workflows.

**Published status.** The partners published a digital-twin workflow.

#### Official sources and media

- [KION Group](https://www.kiongroup.com/en/Newsroom/Story-Categories/Innovation/Article/How-KION-NavVis-and-NVIDIA-are-Collaborating-on-Industrial-Digital-Twins.html?storyid=61568)

<!-- case: gxo-digit | manufacturing | use | Isaac Sim, Isaac Lab, IGX Thor, Halos, Digit -->
<a name="gxo-digit"></a>

### GXO and Agility extend Digit’s tote-handling work to more sites

**GXO · Agility Robotics**

Digit moves totes to a conveyor in Georgia. Agility uses Isaac Sim and Isaac Lab to develop Digit behaviors, and is integrating IGX Thor and Halos for Digit 5.

**Published status.** GXO reported more than 100,000 totes moved. Planned 2027 expansion starts with Digit 4.

#### How the technology fits

The Georgia site uses Digit alongside existing automation to move containers onto conveyors. Agility Arc manages the robot fleet. Agility is introducing IGX Thor and Halos as part of Digit 5’s person-detection safety system.

#### Official sources and media

- [GXO · Agility Robotics](https://www.agilityrobotics.com/content/gxo-and-agility-robotics-expand-partnership-to-accelerate-deployment-of-humanoids-in-u-s-operations)
- [Agility Robotics · Digit 5](https://www.agilityrobotics.com/content/agility-robotics-expands-nvidia-collaboration-as-it-prepares-digit-5-for-commercial-scale)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

#### Related hands-on work

- [Run a robot task in Isaac Lab](isaac-lab.md)

<!-- case: amazon-blue-jay | manufacturing | ended | Digital twin, Blue Jay -->
<a name="amazon-blue-jay"></a>

### Amazon trials a multi-arm picking system and winds down Blue Jay

**Amazon Robotics**

Amazon used a digital twin to develop Blue Jay, a multi-arm robot system, and trialed it in a South Carolina fulfillment facility.

**Published status.** Amazon’s February 2026 update says Blue Jay is no longer in operation.

#### How the technology fits

Amazon simulated the equipment layout and workflow before running the live trial. The company says developments from Blue Jay continue in other prototypes and projects across its operations.

#### Official sources and media

- [Amazon Robotics](https://www.aboutamazon.com/news/operations/new-robots-amazon-fulfillment-agentic-ai)

<!-- case: foxconn-houston-twin | manufacturing | integration | Omniverse, OpenUSD -->
<a name="foxconn-houston-twin"></a>

### Foxconn plans its Houston manufacturing facility in Omniverse

**Foxconn**

Foxconn used Omniverse technologies to design, simulate and optimize the layout for a Houston AI infrastructure manufacturing facility.

**Published status.** NVIDIA showcased the factory design workflow.

#### Official sources and media

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: foxconn-abb-assembly | manufacturing | pilot | RobotStudio HyperReality, Omniverse -->
<a name="foxconn-abb-assembly"></a>

### Foxconn and ABB validate precision assembly in a virtual workcell

**Foxconn · ABB Robotics**

Foxconn is piloting ABB RobotStudio HyperReality for precision metal assembly, using a simulated workcell to test the process.

**Published status.** ABB and NVIDIA describe an early pilot.

#### Official sources and media

- [NVIDIA · ABB Robotics](https://blogs.nvidia.com/blog/abb-robotics-omniverse/)

<!-- case: foxconn-skild-assembly | manufacturing | development | Skild Brain, Blackwell production, Isaac ecosystem -->
<a name="foxconn-skild-assembly"></a>

### Foxconn and Skild AI target precision assembly with dual-arm robots

**Foxconn · Skild AI**

Foxconn and Skild AI are applying general robot intelligence to dual-arm manipulators for high-precision work on Blackwell production lines.

**Published status.** NVIDIA disclosed the development partnership.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: tsmc-virtual-fab | manufacturing | integration | Omniverse, Isaac -->
<a name="tsmc-virtual-fab"></a>

### TSMC combines digital fab design with task-specific robot development

**TSMC**

TSMC uses Omniverse to support fab design and construction and Isaac to develop robots for specific operations at its Phoenix site.

**Published status.** NVIDIA identifies design and robotics development uses.

#### Official sources and media

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: wistron-digital-validation | manufacturing | integration | Omniverse, NVIDIA AI -->
<a name="wistron-digital-validation"></a>

### Wistron builds digital validation into system assembly in Texas

**Wistron**

Wistron uses NVIDIA AI and Omniverse for digital testing and validation of systems it assembles in Fort Worth.

**Published status.** NVIDIA described the validation workflow.

#### Official sources and media

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: samsung-lightwheel-cables | manufacturing | integration | Newton, Lightwheel -->
<a name="samsung-lightwheel-cables"></a>

### Samsung and Lightwheel tune Newton to simulate flexible cable handling

**Samsung Electronics · Lightwheel**

Lightwheel is calibrating Newton so Samsung can train assembly robots to handle cables in a physics simulation.

**Published status.** The disclosed result is a simulation development workflow.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: caterpillar-edge-ai | manufacturing | development | Jetson Thor, Alpamayo 2 Edge, Omniverse -->
<a name="caterpillar-edge-ai"></a>

### Caterpillar brings edge AI to construction equipment and factory planning

**Caterpillar**

Caterpillar demonstrated an operator assistant on Jetson Thor, uses Omniverse for factory layout and material flow, and is developing autonomous tasks with Alpamayo 2 Edge.

**Published status.** Operator-assistance demos, factory twin pilots and equipment autonomy work are at different stages.

#### Official sources and media

- [Caterpillar](https://www.caterpillar.com/en/news/corporate-press-releases/h/cat-nvidia-collab.html)
- [NVIDIA · Caterpillar](https://blogs.nvidia.com/blog/caterpillar-ces-2026/)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: corning-optical-inspection | manufacturing | use | Cosmos, Jetson, Roboflow -->
<a name="corning-optical-inspection"></a>

### Corning and Roboflow give optical cable inspection more defect examples

**Corning · Roboflow**

The collaboration combines Cosmos-generated synthetic defect images and Jetson edge computing for inspection of optical cable components.

**Published status.** Roboflow reported 95% fewer false rejects in its inspection case study.

#### How the technology fits

Existing cameras first flag images. A second-stage RF-DETR model, trained on H100 GPUs and deployed on Jetson Orin NX, checks the flagged regions against Corning’s defect criteria. The yield and false-reject improvements are reported by the integration partner for its case study.

#### Workflow

1. Buffering-line cameras
2. Cosmos synthetic defect examples
3. RF-DETR on Jetson Orin NX
4. Review flagged areas

#### Official sources and media

- [NVIDIA · U.S. manufacturing](https://blogs.nvidia.com/blog/america-industrial-expansion-chip-production-jobs-local-suppliers/)
- [Roboflow’s Corning case study and inspection images](https://roboflow.com/case-studies/corning)

#### Related hands-on work

- [Inspect synthetic camera outputs](labs/replicator-outputs.md)

<!-- case: graymatter-surface-finishing | manufacturing | use | Isaac Sim, Isaac Lab, Newton -->
<a name="graymatter-surface-finishing"></a>

### GrayMatter takes robot surface finishing from physics simulation to composites

**GrayMatter Robotics · Performance Composites**

GrayMatter integrated Isaac Sim, Isaac Lab and Newton into Factory SuperIntelligence for applications including surface finishing at Performance Composites.

**Published status.** NVIDIA disclosed the integrated tools and the application.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: schaeffler-digit | manufacturing | use | Isaac Sim, Isaac Lab, Digit -->
<a name="schaeffler-digit"></a>

### Schaeffler uses simulation-trained Digit robots for plant material handling

**Schaeffler · Agility Robotics**

Agility’s Isaac Sim and Isaac Lab workflow develops and validates Digit behaviors used in material handling at Schaeffler’s South Carolina plant.

**Published status.** NVIDIA identified a live material-handling application.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<a name="robotics"></a>

## Robotics and world models

<!-- case: lg-cloid-tennessee | robotics | pilot | Cosmos, GR00T, Jetson AGX Thor, CLOiD -->
<a name="lg-cloid-tennessee"></a>

### LG takes GR00T-powered CLOiD onto the factory floor

**LG Electronics**

LG and NVIDIA link real factory data, Cosmos augmentation, GR00T training and simulation evaluation for its CLOiD humanoid. The robot uses Jetson AGX Thor onboard.

**Published status.** LG confirmed testing in a Tennessee production process. NVIDIA identified parts handling and assembly in December.

![The repository’s Isaac Sim GR00T pick-and-place exercise](../../site/public/showcase/gr00t-placement.jpg)

[Still from the community lab](labs/gr00t-placement.md)

#### How the technology fits

Factory-floor recordings capture the task, the parts and how they are handled. Cosmos adds variation to the training material. Simulation provides an evaluation stage before testing the task with physical hardware. LG has not disclosed the number of lines in the trial or the sustained operating scale.

#### Workflow

1. Factory demonstrations
2. Cosmos augmentation
3. GR00T training and sim evaluation
4. CLOiD on Jetson AGX Thor

#### Official sources and media

- [LG Electronics · Tennessee plant](https://www.lg.com/us/newsroom/home-appliance/lg-electronics-tennessee-plant-produces-10-millionth-laundry-appliance)
- [NVIDIA · AI Day Seoul](https://blogs.nvidia.com/blog/korea-physical-ai-ecosystem/)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)
- [LG’s Data Factory announcement and CLOiD photos](https://www.lg.com/global/newsroom/news/corporate/lg-electronics-accelerates-robotics-collaboration-with-nvidia/)

#### Related hands-on work

- [Evaluate a GR00T pick-and-place rollout](labs/gr00t-placement.md)

<!-- case: boston-dynamics-atlas | robotics | integration | Jetson Thor, Isaac Lab, Isaac Sim, Atlas -->
<a name="boston-dynamics-atlas"></a>

### Boston Dynamics trains Atlas in Isaac Lab and brings Jetson Thor onboard

**Boston Dynamics · Hyundai Motor Group**

Boston Dynamics is using Isaac Lab to develop dexterity and locomotion policies for Atlas and is integrating Jetson Thor into the robot.

**Published status.** The robot training center opened separately for manufacturing tasks.

#### Official sources and media

- [Boston Dynamics · Atlas](https://bostondynamics.com/news/boston-dynamics-expands-collaboration-with-nvidia/)
- [Boston Dynamics · RMAC](https://bostondynamics.com/news/boston-dynamics-opens-robotics-metaplant-application-center-to-train-humanoid-robots-for-manufacturing-tasks)

<!-- case: abb-robotstudio | robotics | pilot | Omniverse, RobotStudio HyperReality -->
<a name="abb-robotstudio"></a>

### ABB brings physics and synthetic data to virtual robot commissioning

**ABB Robotics**

ABB combines its RobotStudio commissioning environment with Omniverse simulation and synthetic data in RobotStudio HyperReality.

**Published status.** ABB reported an initial assembly pilot.

#### Official sources and media

- [ABB Robotics](https://www.abb.com/global/en/news/137409/abb-robotics-and-nvidia-white-paper-defines-transformative-impact-of-physical-ai-on-manufacturing)
- [NVIDIA’s RobotStudio HyperReality images and workflow](https://blogs.nvidia.com/blog/abb-robotics-omniverse/)

<!-- case: fanuc-virtual-commissioning | robotics | integration | Omniverse, Isaac, OpenUSD -->
<a name="fanuc-virtual-commissioning"></a>

### FANUC brings OpenUSD robot models into virtual production lines

**FANUC**

FANUC is integrating Omniverse and Isaac into virtual commissioning and supports OpenUSD digital models for factory twins.

**Published status.** NVIDIA reported integration work for manufacturing simulation.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: yaskawa-virtual-commissioning | robotics | integration | Omniverse, Isaac -->
<a name="yaskawa-virtual-commissioning"></a>

### Yaskawa brings production-line validation into virtual commissioning

**Yaskawa**

Yaskawa is integrating Omniverse and Isaac to validate robot applications and production lines before deployment.

**Published status.** NVIDIA announced integration work.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: kuka-virtual-commissioning | robotics | integration | Omniverse, Isaac -->
<a name="kuka-virtual-commissioning"></a>

### KUKA validates robot workcells in physically accurate digital twins

**KUKA**

KUKA is bringing Omniverse libraries and Isaac simulation into digital twins for virtual commissioning of robot applications and production lines.

**Published status.** NVIDIA announced integration work.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: franka-groot | robotics | integration | GR00T, Isaac ecosystem -->
<a name="franka-groot"></a>

### Franka Robotics develops manipulation behaviors with GR00T workflows

**Franka Robotics**

Franka uses GR00T-enabled workflows to simulate, train and validate new behaviors for robots.

**Published status.** NVIDIA disclosed the development workflow.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: neura-humanoids | robotics | demo | GR00T, Jetson Thor, Isaac ecosystem -->
<a name="neura-humanoids"></a>

### NEURA Robotics unveils humanoids built with Thor and GR00T workflows

**NEURA Robotics**

NEURA uses GR00T-enabled simulation and training for robot behaviors and unveiled next-generation humanoids using Jetson Thor.

**Published status.** NVIDIA identified robot demonstrations and development uses.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: humanoid-jetson | robotics | integration | Jetson Thor, GR00T, Isaac ecosystem -->
<a name="humanoid-jetson"></a>

### Humanoid adds Jetson Thor and trains robot behaviors with GR00T

**Humanoid**

Humanoid integrated Jetson Thor and is using GR00T-enabled workflows to simulate, train and validate robot behavior.

**Published status.** NVIDIA disclosed the hardware integration and training workflow.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: agibot-genie-sim | robotics | integration | Genie Sim 3.0, Isaac Sim, GR00T -->
<a name="agibot-genie-sim"></a>

### AGIBOT connects Genie Sim to Isaac Sim for humanoid development

**AGIBOT**

AGIBOT integrated Genie Sim 3.0 with Isaac Sim and separately announced adoption of GR00T N models.

**Published status.** The disclosures cover simulator integration and model adoption.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)
- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: universal-robots-skild | robotics | development | Skild Brain, Isaac ecosystem -->
<a name="universal-robots-skild"></a>

### Universal Robots and Skild AI bring shared intelligence to cobots

**Universal Robots · Skild AI**

Skild AI and Universal Robots aim to embed a common robot intelligence layer in collaborative industrial systems.

**Published status.** NVIDIA disclosed the partnership.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: fieldai-cosmos | robotics | integration | Cosmos, Isaac -->
<a name="fieldai-cosmos"></a>

### FieldAI generates training data with Cosmos and tests robot policies in Isaac

**FieldAI**

FieldAI uses Cosmos world models for data generation and Isaac simulation frameworks to evaluate general robot policies.

**Published status.** NVIDIA described the development workflow.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: world-labs-isaac | robotics | integration | Isaac Sim, generative world models -->
<a name="world-labs-isaac"></a>

### World Labs tests generated worlds in Isaac Sim

**World Labs**

World Labs is using Isaac Sim to validate its generative world models.

**Published status.** NVIDIA disclosed the simulation validation use, without naming a model version.

#### How the technology fits

The published roles are distinct. The generative model creates a world, and Isaac Sim is used for validation. The source does not specify an asset format or conversion pipeline.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

#### Related hands-on work

- [Generate a 3D world from text or an image](labs/worldgen-scenes.md)

<!-- case: disney-newton | robotics | demo | Newton, Warp, Kamino -->
<a name="disney-newton"></a>

### Disney trains Olaf and BDX Droids with Warp-powered physics

**Walt Disney Imagineering**

Disney developed Kamino on NVIDIA Warp and integrated it into Newton to train robot policies for Olaf and BDX Droids.

**Published status.** Disney and NVIDIA showed Olaf in person at GTC and described how the robots were trained.

#### How the technology fits

Kamino is a GPU-accelerated physics simulator built on Warp and integrated into Newton. Disney used it to train policies for Olaf and BDX Droids. NVIDIA describes training goals such as quieter impacts and thermal management for Olaf and navigation for the droids.

#### Official sources and media

- [Walt Disney Imagineering](https://disneyexperiences.com/nvidia-gtc-olaf-robotic-character/)
- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

#### Related hands-on work

- [Compare Newton contact and friction](labs/newton-materials.md)

<!-- case: ptc-onshape-isaac | robotics | development | Onshape, OpenUSD, Isaac Sim -->
<a name="ptc-onshape-isaac"></a>

### PTC connects Onshape CAD to physically accurate robot simulation

**PTC · FANUC America**

PTC announced a route from Onshape CAD to OpenUSD and Isaac Sim for validating robot designs, with FANUC America among the named engineering teams.

**Published status.** PTC announced the design-to-simulation integration.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<a name="engineering"></a>

## Engineering and healthcare

<!-- case: samsung-physicsnemo | engineering | integration | PhysicsNeMo, CUDA-X, cuDSS, cuEST -->
<a name="samsung-physicsnemo"></a>

### Samsung applies AI physics to chip-scale thermal and mechanical simulation

**Samsung Electronics**

Samsung combines predicted effective material properties with GPU-accelerated simulation and is working with NVIDIA libraries to speed other parts of semiconductor engineering.

**Published status.** Published speedups apply to specific benchmarks, not general chip design.

#### Official sources and media

- [Samsung Electronics](https://semiconductor.samsung.com/kr/news-events/tech-blog/samsung-showcases-ai-driven-semiconductor-engineering-research-and-collaboration-with-nvidia-at-nvidia-ai-day-seoul-2026/)

<!-- case: honda-fluent | engineering | use | Ansys Fluent, Grace Blackwell -->
<a name="honda-fluent"></a>

### Honda accelerates vehicle aerodynamics with GPU-accelerated Fluent

**Honda**

Honda runs vehicle aerodynamic simulations with Synopsys Ansys Fluent on NVIDIA Grace Blackwell.

**Published status.** NVIDIA reported a 34× improvement in its comparison with a CPU run.

#### Official sources and media

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: rivian-simulia | engineering | use | SIMULIA Abaqus, PowerFlow, NVIDIA accelerated computing -->
<a name="rivian-simulia"></a>

### Rivian uses GPU-accelerated SIMULIA tools for vehicle simulation

**Rivian · Dassault Systèmes**

Rivian uses Dassault Systèmes’ SIMULIA Abaqus and PowerFlow on NVIDIA infrastructure to support vehicle simulation testing.

**Published status.** NVIDIA identified an engineering application.

#### Official sources and media

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: ansys-virtual-wind-tunnel | engineering | integration | Omniverse, Ansys Fluent, Grace Hopper -->
<a name="ansys-virtual-wind-tunnel"></a>

### Ansys connects Fluent to an interactive virtual wind tunnel

**Ansys**

Ansys adopted the Omniverse Blueprint for computer-aided engineering digital twins and applied it to accelerated Fluent simulations.

**Published status.** NVIDIA published a high-resolution automotive simulation benchmark.

#### Official sources and media

- [NVIDIA · virtual wind tunnel](https://nvidianews.nvidia.com/news/nvidia-announces-omniverse-real-time-physics-digital-twins-with-industry-software-leaders)

<!-- case: cadence-ascendance | engineering | use | Cadence Fidelity, NVIDIA GPUs -->
<a name="cadence-ascendance"></a>

### Ascendance runs full aerodynamic studies with GPU-accelerated Cadence Fidelity

**Cadence · Ascendance**

Ascendance uses Cadence Fidelity on NVIDIA GPUs to evaluate hybrid electric propulsion and vertical takeoff and landing scenarios.

**Published status.** NVIDIA described the engineering use and its time-to-result.

#### Official sources and media

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: ge-healthcare-autonomous-imaging | engineering | development | Isaac for Healthcare, Cosmos, Omniverse, Jetson -->
<a name="ge-healthcare-autonomous-imaging"></a>

### GE HealthCare and NVIDIA explore autonomous X-ray and ultrasound

**GE HealthCare**

GE HealthCare plans to use NVIDIA simulation, model and edge compute tools to develop autonomous imaging workflows.

**Published status.** The announcement covers development cooperation.

#### Official sources and media

- [GE HealthCare](https://investor.gehealthcare.com/news-releases/news-release-details/ge-healthcare-and-nvidia-reimagine-diagnostic-imaging-autonomous)

<!-- case: medtronic-holoscan | engineering | development | Holoscan, IGX, GI Genius AI Access -->
<a name="medtronic-holoscan"></a>

### Medtronic opens a path for developers to build real-time endoscopy AI

**Medtronic · Cosmo Pharmaceuticals**

Medtronic and Cosmo Pharmaceuticals announced Holoscan and IGX integration to support third-party development and evaluation for GI Genius.

**Published status.** The 2023 announcement covers the platform and planned technology integration.

#### Official sources and media

- [Medtronic](https://news.medtronic.com/2023-03-22-Medtronic-to-boost-AI-innovation-with-new-platform-introduction)

<!-- case: applied-materials-ginestra | engineering | use | CUDA-X, Ginestra -->
<a name="applied-materials-ginestra"></a>

### Applied Materials speeds up physics-based materials trials with CUDA-X

**Applied Materials**

Applied Materials uses NVIDIA libraries to speed Ginestra simulations so engineers can evaluate candidate materials before physical trials.

**Published status.** NVIDIA reported up to 10× acceleration against CPU-only simulation for the stated comparison.

#### Official sources and media

- [NVIDIA · U.S. manufacturing](https://blogs.nvidia.com/blog/america-industrial-expansion-chip-production-jobs-local-suppliers/)

<!-- case: xrlabs-surgical-imaging | engineering | pilot | Holoscan, IGX Thor -->
<a name="xrlabs-surgical-imaging"></a>

### XRlabs brings real-time tracking and overlays to surgical imaging

**XRlabs · Lenox Hill Hospital**

XRlabs uses Holoscan and IGX Thor to combine imaging and navigation for instrument tracking and anatomy overlays.

**Published status.** NVIDIA reported first-in-human use at Lenox Hill Hospital.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: rovex-patient-transport | engineering | integration | Jetson AGX Orin, Isaac Sim -->
<a name="rovex-patient-transport"></a>

### Rovex tests hospital stretcher robots in Isaac Sim

**Rovex**

Rovex powers its robots with Jetson AGX Orin and uses Isaac Sim to generate synthetic data and test hospital transport scenarios.

**Published status.** NVIDIA described the simulation and edge-computing workflow.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<a name="field"></a>

## Agriculture and construction

<!-- case: aigen-field-robots | field | use | Jetson Orin NX, Cosmos, Alchemy -->
<a name="aigen-field-robots"></a>

### Aigen powers solar field robots with Jetson and generates training data with Cosmos

**Aigen**

Aigen uses Jetson Orin NX in Element field robots and combines recorded field data with Cosmos in its Alchemy world model.

**Published status.** NVIDIA disclosed both the onboard and training-data uses.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: bonsai-robotics-cosmos | field | integration | Cosmos, Bonsai World -->
<a name="bonsai-robotics-cosmos"></a>

### Bonsai Robotics prepares farm equipment for unfamiliar terrain in simulation

**Bonsai Robotics**

Bonsai World uses Cosmos and accelerated computing to create conditions agricultural machines can encounter after deployment.

**Published status.** NVIDIA reported simulation use for edge cases.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: burro-isaac-sim | field | use | Isaac Sim, field robot telemetry -->
<a name="burro-isaac-sim"></a>

### Burro improves farm robot autonomy with field data and Isaac Sim

**Burro**

Burro uses deployed fleet data with Isaac Sim to evaluate towing, transport and vegetation management.

**Published status.** NVIDIA reported more than 800 robots deployed across 17 countries.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: bedrock-autonomous-excavators | field | use | Jetson, edge machine learning -->
<a name="bedrock-autonomous-excavators"></a>

### Bedrock deploys Jetson-powered excavators on commercial jobsites

**Bedrock Robotics**

Bedrock runs machine-learning models at the edge on Jetson to automate excavation equipment.

**Published status.** The company reported deployments at commercial jobsites in Nevada and Texas.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)
