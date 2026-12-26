# Industry case studies

[한국어](../ko/industry-cases.md) · [Search and filter on GitHub Pages](https://james-joobs.github.io/awesome-nvidia-physical-ai/industry-cases/)

How do companies use NVIDIA Physical AI in vehicles, factories, robots and field equipment? Each case describes what the company has announced or tested and links to the original announcement or technical material. Last reviewed December 2, 2026.

[Autonomous driving and vehicle computing](#driving) · [Manufacturing, logistics and digital twins](#manufacturing) · [Robotics and world models](#robotics) · [Engineering and healthcare](#engineering) · [Agriculture and construction](#field)

<a name="driving"></a>

## Autonomous driving and vehicle computing

<!-- case: bosch-hyperion | driving | development | Hyperion, Halos, DRIVE AGX Thor -->
<a name="bosch-hyperion"></a>

### Bosch starts series development of an L4-ready vehicle computer with NVIDIA Hyperion

**Bosch Mobility**

Bosch is building its ADAS Integration Platform automated around NVIDIA’s compute, sensor and safety platforms.

**Published status.** Bosch is targeting a 2028 start of production for the computer. Customer vehicles and an on-road launch schedule were not disclosed.

![Bosch ADAS Integration Platform press image](../../site/public/industry-cases/bosch-adas-platform.webp)

[Picture: Bosch](https://www.bosch-press.com.br/pressportal/be/en/image-37125.html)

#### How the technology fits

Hyperion specifies a reference design for the sensors and computer. Halos provides the safety framework. Bosch integrates these components into an onboard computer it can supply at scale. Bosch named DRIVE AGX Thor in its 2025 ADAS announcement. Its 2026 production plans left the driving models and OEM customer unspecified.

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

Volvo Cars plans to integrate Hyperion, Halos OS and Alpamayo Stack into its own vehicle designs and safety systems.

**Published status.** The announcement covers future Volvo cars and does not specify a vehicle-by-vehicle rollout.

#### Official sources and media

- [Volvo Cars](https://www.volvocars.com/intl/media/press-releases/6BDB4FC313366147/)

<!-- case: mercedes-drive-assist | driving | development | Hyperion, Halos, Alpamayo Stack, MB.OS -->
<a name="mercedes-drive-assist"></a>

### Mercedes-Benz prepares point-to-point driving assistance for Germany

**Mercedes-Benz**

With MB.DRIVE ASSIST PRO, drivers choose a destination and get assistance along the route. The system uses MB.OS, Hyperion, Halos and Alpamayo.

**Published status.** Mercedes-Benz announced SAE Level 2 driver assistance, with ordering expected in Germany in the first half of 2027. Its L3 and L4 development is a separate program.

#### Official sources and media

- [Mercedes-Benz](https://media.mercedes-benz.com/en/article/a05b5ec5-ce60-48cc-95ba-8fab86012b48)

<!-- case: porsche-av-data-flywheel | driving | integration | Cosmos Data Factory, NuRec, Voxel51 FiftyOne, Microsoft Azure -->
<a name="porsche-av-data-flywheel"></a>

### Porsche builds an AV data flywheel to replay rare driving events

**Volkswagen Group · Porsche · CARIAD · Voxel51**

Porsche leads a Volkswagen Group effort to turn fleet recordings into regression tests. Teams check the recordings, reconstruct selected scenes with NuRec and use Cosmos Data Factory to generate more scenarios.

**Published status.** The collaborators published an initial workflow. The announced reductions in repeated road testing and development time are projections.

![The repository’s PandaSet road reconstruction exercise](../../site/public/showcase/reality-road-novel.jpg)

[Still from the community lab](labs/nurec-rgb-reality.md)

#### How the technology fits

Teams use FiftyOne to find relevant recordings, check calibration and verify camera–LiDAR synchronization. NuRec reconstructs the scenes, and Cosmos Data Factory can add variations. A failed regression test helps the team decide which scenes to examine next. The pipeline runs on Microsoft Azure.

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

- [Reconstruct a road from RGB images](labs/nurec-rgb-reality.md)
- [Evaluate a driving policy in AlpaSim](workflows/alpasim-closed-loop.md)

<!-- case: volkswagen-id-buzz | driving | demo | Hyperion, ID. Buzz AD -->
<a name="volkswagen-id-buzz"></a>

### Volkswagen showcases a Hyperion-based ID. Buzz AD platform

**Volkswagen Commercial Vehicles**

Volkswagen Commercial Vehicles demonstrated how the ID. Buzz AD can support several autonomous driving systems with the same Hyperion sensors and computing architecture.

**Published status.** The announcement covers the vehicle platform shown at GTC Berlin.

#### Official sources and media

- [NVIDIA · GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: bolt-lucid-robotaxi | driving | development | Hyperion, Alpamayo Stack -->
<a name="bolt-lucid-robotaxi"></a>

### Bolt and Lucid lay the groundwork for Europe’s next robotaxi fleets

**Bolt·Lucid**

Bolt chose Alpamayo Stack for its European robotaxi program. It plans to start with Lucid vehicles built on Hyperion.

**Published status.** Madrid data collection is targeted for 2027 and remains subject to regulatory approval.

#### Official sources and media

- [NVIDIA · GTC Berlin](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: einride-autonomous-freight | driving | development | Hyperion, Alpamayo, Halos, Cosmos -->
<a name="einride-autonomous-freight"></a>

### Einride brings Alpamayo into its next generation of autonomous freight trucks

**Einride**

Einride is building the next version of Einride Driver on Hyperion. Alpamayo and Halos form part of the driving software, while Cosmos world models help engineers develop and test it.

**Published status.** Public-road introduction for the new configuration is targeted for the second half of 2027.

#### Official sources and media

- [Einride](https://www.einride.tech/press/3385407)
- [NVIDIA’s development and validation stack](https://nvidianews.nvidia.com/news/european-mobility-leaders-build-safe-vehicles-and-robotaxi-fleets-on-nvidia-hyperion)

<!-- case: nissan-wayve-robotaxi | driving | demo | Hyperion, Wayve AI Driver -->
<a name="nissan-wayve-robotaxi"></a>

### Nissan and Wayve show a Hyperion-powered robotaxi

**Nissan·Wayve**

Nissan and Wayve demonstrated a robotaxi running Wayve’s driving software on NVIDIA’s Hyperion architecture.

**Published status.** The vehicle was presented as part of a Level 4 development program.

#### Official sources and media

- [Wayve · Nissan](https://wayve.ai/press/wayve-nissan-robotaxi-gtc/)

<!-- case: stellantis-wayve-france | driving | development | Hyperion, Wayve AI Driver -->
<a name="stellantis-wayve-france"></a>

### Stellantis, Wayve and NVIDIA plan staged autonomous-vehicle trials in France

**Wayve·Stellantis**

In France, the partners plan to develop and validate Wayve driving software on Stellantis vehicles using NVIDIA technology.

**Published status.** The partners announced a staged testing and deployment effort.

#### Official sources and media

- [Wayve · Stellantis](https://wayve.ai/press/wayve-stellantis-nvidia-collaborate-on-deployment-across-france/)

<!-- case: byd-hyperion | driving | development | Hyperion, DRIVE -->
<a name="byd-hyperion"></a>

### BYD builds its next Level 4 vehicle program on Hyperion

**BYD**

BYD chose Hyperion as the reference design for the sensors and computer in its next generation of Level 4 vehicles.

**Published status.** NVIDIA announced platform adoption and development.

#### Official sources and media

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: geely-hyperion | driving | development | Hyperion, DRIVE -->
<a name="geely-hyperion"></a>

### Geely selects Hyperion for its next-generation Level 4 program

**Geely**

Geely chose Hyperion’s production-ready sensor and computing design for its next generation of automated vehicles.

**Published status.** NVIDIA announced platform adoption and development.

#### Official sources and media

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: isuzu-tier-iv-bus | driving | development | DRIVE AGX Thor, Hyperion -->
<a name="isuzu-tier-iv-bus"></a>

### Isuzu and TIER IV develop a Level 4 bus on DRIVE AGX Thor

**Isuzu·TIER IV**

Isuzu and TIER IV are developing an autonomous bus around DRIVE AGX Thor, the vehicle computer in Hyperion.

**Published status.** The announced program is joint Level 4 bus development.

#### Official sources and media

- [NVIDIA · GTC](https://nvidianews.nvidia.com/news/drive-hyperion-level-4)

<!-- case: uber-robotaxi | driving | development | DRIVE AV, Hyperion, Cosmos -->
<a name="uber-robotaxi"></a>

### Uber connects vehicle and autonomy developers for a global robotaxi network

**Uber**

Uber and NVIDIA are working with vehicle manufacturers and driving software developers on Hyperion-based robotaxis. A separate Cosmos data factory project supports autonomous driving data curation.

**Published status.** Service availability and the driving software depend on the partner and market.

#### Official sources and media

- [NVIDIA · Uber](https://nvidianews.nvidia.com/news/nvidia-uber-robotaxi)

<!-- case: hyundai-kia-hyperion | driving | development | Hyperion, DRIVE, Motional -->
<a name="hyundai-kia-hyperion"></a>

### Hyundai Motor and Kia expand NVIDIA collaboration for driver assistance and robotaxis

**Hyundai Motor · Kia**

Hyundai Motor and Kia plan to use fleet data and NVIDIA’s training, simulation and validation tools to develop software-defined vehicles with Hyperion.

**Published status.** The program covers planned L2 and above features in selected vehicles and exploration of greater L4 cooperation with Motional.

#### Official sources and media

- [NVIDIA · Hyundai Motor Group](https://nvidianews.nvidia.com/news/hyundai-motor-kia-autonomous-driving)

<!-- case: kakao-mobility-kia | driving | development | Hyperion, DRIVE AGX Thor, Halos, Kia PBV -->
<a name="kakao-mobility-kia"></a>

### Kakao Mobility plans a Level 4 stack for Kia purpose-built vehicles

**Kakao Mobility · Kia**

Kakao Mobility plans to run its driving software in Kia purpose-built vehicles equipped with Hyperion, DRIVE AGX Thor and Halos.

**Published status.** The partners announced a development effort aimed at future mobility services in Korea.

#### Official sources and media

- [NVIDIA · AI Day Seoul](https://blogs.nvidia.com/blog/korea-physical-ai-ecosystem/)

<!-- case: aptiv-drive | driving | development | DRIVE, Hyperion -->
<a name="aptiv-drive"></a>

### Aptiv expands NVIDIA collaboration for highly automated driving

**Aptiv**

Aptiv is integrating vehicle sensors and its own software with NVIDIA DRIVE.

**Published status.** The companies announced expanded development cooperation.

#### Official sources and media

- [Aptiv](https://ir.aptiv.com/news/news-details/2026/Aptiv-Expands-Collaboration-with-NVIDIA-to-Accelerate-Affordable-Highly-Automated-Driving/default.aspx)

<a name="manufacturing"></a>

## Manufacturing, logistics and digital twins

<!-- case: siemens-pcb-inspection | manufacturing | pilot | Cosmos Data Factory, Teamcenter, Process Preparation X, AOI -->
<a name="siemens-pcb-inspection"></a>

### Siemens trains PCB inspection with synthetic defects before boards are built

**Siemens**

Siemens builds a digital twin of a circuit board assembly from PCB design files. Engineers use Cosmos Data Factory to generate images of intact and defective boards for optical inspection.

**Published status.** Siemens publicized testing at its Erlangen plant. The announcement did not quantify factory-wide deployment or yield improvement.

![Automated production line at Siemens’ Erlangen electronics factory](../../site/public/industry-cases/siemens-erlangen-line.webp)

[www.siemens.com/press](https://press.siemens.com/global/en/pressrelease/siemens-partners-nvidia-advance-ai-driven-autonomous-factories)

#### How the technology fits

Teamcenter supplies the board design and bill of materials. Process Preparation X converts both into a digital twin of the assembly. Engineers can generate images of missing or misplaced parts even when they have few defective boards to inspect.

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

Before moving equipment, PepsiCo tests proposed layouts in Siemens Digital Twin Composer and NVIDIA Omniverse. The virtual factory includes machinery, conveyors and the routes operators follow.

**Published status.** PepsiCo reported a 20% throughput increase in an initial deployment.

#### Official sources and media

- [PepsiCo](https://www.pepsico.com/en/newsroom/press-releases/2025/pepsico-announces-industry-first-ai-and-digital-twin-collaboration-with-siemens-and-nvidia)

<!-- case: bmw-virtual-factory | manufacturing | use | Omniverse, OpenUSD -->
<a name="bmw-virtual-factory"></a>

### BMW scales its Virtual Factory to plan production in 3D

**BMW Group**

Before changing a production site, BMW teams use Omniverse to plan the layout, review equipment and coordinate work in a virtual plant.

**Published status.** BMW reported use and expansion of the planning workflow.

#### Official sources and media

- [BMW Group · Virtual Factory](https://www.press.bmwgroup.com/global/article/detail/T0450699EN?forceSitePreference=DESKTOP)

<!-- case: bmw-figure-spartanburg | manufacturing | pilot | Figure 02, Figure 03, Isaac ecosystem -->
<a name="bmw-figure-spartanburg"></a>

### BMW puts Figure’s humanoid to work in Spartanburg body production

**BMW · Figure**

Figure 02 placed sheet-metal parts in fixtures on the production line. In a separate logistics project, the team is studying how Figure 03 can put parts in the required order.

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

KION and NavVis scan warehouses and use the resulting geometry in Omniverse, Mega and Isaac Sim to develop automation systems and plan how robots will work.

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

In Georgia, Digit works alongside existing automation to lift totes onto conveyors. Agility Arc manages the fleet. Agility plans to use IGX Thor and Halos to help Digit 5 detect people.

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

Amazon designed its multi-arm Blue Jay system in a digital twin, then tested it at a fulfillment facility in South Carolina.

**Published status.** Amazon’s February 2026 update says Blue Jay is no longer in operation.

#### How the technology fits

Amazon simulated the equipment layout and workflow before running the live trial. The company says developments from Blue Jay continue in other prototypes and projects across its operations.

#### Official sources and media

- [Amazon Robotics](https://www.aboutamazon.com/news/operations/new-robots-amazon-fulfillment-agentic-ai)

<!-- case: foxconn-houston-twin | manufacturing | integration | Omniverse, OpenUSD -->
<a name="foxconn-houston-twin"></a>

### Foxconn plans its Houston manufacturing facility in Omniverse

**Foxconn**

Foxconn used Omniverse to design, simulate and refine the layout of a Houston facility that manufactures AI infrastructure.

**Published status.** NVIDIA showcased the factory design workflow.

#### Official sources and media

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: foxconn-abb-assembly | manufacturing | pilot | RobotStudio HyperReality, Omniverse -->
<a name="foxconn-abb-assembly"></a>

### Foxconn and ABB validate precision assembly in a virtual workcell

**Foxconn · ABB Robotics**

Foxconn is testing precision metal assembly in a virtual workcell built with ABB RobotStudio HyperReality.

**Published status.** ABB and NVIDIA describe an early pilot.

#### Official sources and media

- [NVIDIA · ABB Robotics](https://blogs.nvidia.com/blog/abb-robotics-omniverse/)

<!-- case: foxconn-skild-assembly | manufacturing | development | Skild Brain, Blackwell production, Isaac ecosystem -->
<a name="foxconn-skild-assembly"></a>

### Foxconn and Skild AI target precision assembly with dual-arm robots

**Foxconn · Skild AI**

Foxconn and Skild AI are adapting a general-purpose robot policy for precision assembly with two robot arms on Blackwell production lines.

**Published status.** NVIDIA disclosed the development partnership.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: tsmc-virtual-fab | manufacturing | integration | Omniverse, Isaac -->
<a name="tsmc-virtual-fab"></a>

### TSMC combines digital fab design with task-specific robot development

**TSMC**

TSMC plans fab layouts and construction in Omniverse. It uses Isaac to develop robots for specific tasks at the Phoenix site.

**Published status.** NVIDIA identifies design and robotics development uses.

#### Official sources and media

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: wistron-digital-validation | manufacturing | integration | Omniverse, NVIDIA AI -->
<a name="wistron-digital-validation"></a>

### Wistron builds digital validation into system assembly in Texas

**Wistron**

Wistron uses NVIDIA AI and Omniverse to test and validate virtual copies of the systems it assembles in Fort Worth.

**Published status.** NVIDIA described the validation workflow.

#### Official sources and media

- [NVIDIA · manufacturing](https://nvidianews.nvidia.com/news/nvidia-us-manufacturing-robotics-physical-ai)

<!-- case: samsung-lightwheel-cables | manufacturing | integration | Newton, Lightwheel -->
<a name="samsung-lightwheel-cables"></a>

### Samsung and Lightwheel tune Newton to simulate flexible cable handling

**Samsung Electronics · Lightwheel**

Lightwheel is tuning how Newton simulates cables so Samsung can train assembly robots to handle them.

**Published status.** The disclosed result is a simulation development workflow.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: caterpillar-edge-ai | manufacturing | development | Jetson Thor, Alpamayo 2 Edge, Omniverse -->
<a name="caterpillar-edge-ai"></a>

### Caterpillar brings edge AI to construction equipment and factory planning

**Caterpillar**

Caterpillar demonstrated an operator assistant running on Jetson Thor. Its engineers plan factory layouts and material flow in Omniverse and use Alpamayo 2 Edge to develop autonomous equipment.

**Published status.** Operator-assistance demos, factory twin pilots and equipment autonomy work are at different stages.

#### Official sources and media

- [Caterpillar](https://www.caterpillar.com/en/news/corporate-press-releases/h/cat-nvidia-collab.html)
- [NVIDIA · Caterpillar](https://blogs.nvidia.com/blog/caterpillar-ces-2026/)
- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: corning-optical-inspection | manufacturing | use | Cosmos, Jetson, Roboflow -->
<a name="corning-optical-inspection"></a>

### Corning and Roboflow give optical cable inspection more defect examples

**Corning · Roboflow**

The partners generate images of optical cable defects with Cosmos and run inspections on Jetson at the production site.

**Published status.** Roboflow reported 95% fewer false rejects in its inspection case study.

#### How the technology fits

Existing cameras flag images for a second check. An RF-DETR model trained on H100 GPUs runs on Jetson Orin NX and checks those regions against Corning’s defect criteria. The integration partner reported the improvements in yield and false rejects in its case study.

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

GrayMatter added Isaac Sim, Isaac Lab and Newton to its Factory SuperIntelligence platform. One application is robotic surface finishing at Performance Composites.

**Published status.** NVIDIA disclosed the integrated tools and the application.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: schaeffler-digit | manufacturing | use | Isaac Sim, Isaac Lab, Digit -->
<a name="schaeffler-digit"></a>

### Schaeffler uses simulation-trained Digit robots for plant material handling

**Schaeffler · Agility Robotics**

Agility trains and tests Digit in Isaac Sim and Isaac Lab for material handling at Schaeffler’s South Carolina plant.

**Published status.** NVIDIA identified a live material-handling application.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<a name="robotics"></a>

## Robotics and world models

<!-- case: lg-cloid-tennessee | robotics | pilot | Cosmos, GR00T, Jetson AGX Thor, CLOiD -->
<a name="lg-cloid-tennessee"></a>

### LG takes GR00T-powered CLOiD onto the factory floor

**LG Electronics**

LG and NVIDIA use factory recordings and Cosmos to generate training examples for CLOiD. They train the humanoid with GR00T, evaluate it in simulation and run its policy on an onboard Jetson AGX Thor.

**Published status.** LG confirmed testing in a Tennessee production process. NVIDIA identified parts handling and assembly in December.

![The repository’s Isaac Sim GR00T pick-and-place exercise](../../site/public/showcase/gr00t-placement.jpg)

[Still from the community lab](labs/gr00t-placement.md)

#### How the technology fits

Recordings show which parts workers handle and how they move them. Cosmos generates variations on those examples. The team evaluates each task in simulation before trying it on the robot. LG has not disclosed how many lines took part or the scale of sustained operations.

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

Boston Dynamics trains Atlas in Isaac Lab to move and handle objects. The team is also integrating Jetson Thor into the robot.

**Published status.** The robot training center opened separately for manufacturing tasks.

#### Official sources and media

- [Boston Dynamics · Atlas](https://bostondynamics.com/news/boston-dynamics-expands-collaboration-with-nvidia/)
- [Boston Dynamics · RMAC](https://bostondynamics.com/news/boston-dynamics-opens-robotics-metaplant-application-center-to-train-humanoid-robots-for-manufacturing-tasks)

<!-- case: abb-robotstudio | robotics | pilot | Omniverse, RobotStudio HyperReality -->
<a name="abb-robotstudio"></a>

### ABB brings physics and synthetic data to virtual robot commissioning

**ABB Robotics**

With RobotStudio HyperReality, ABB engineers can test robot installations virtually using Omniverse simulation and synthetic data in RobotStudio.

**Published status.** ABB reported an initial assembly pilot.

#### Official sources and media

- [ABB Robotics](https://www.abb.com/global/en/news/137409/abb-robotics-and-nvidia-white-paper-defines-transformative-impact-of-physical-ai-on-manufacturing)
- [NVIDIA’s RobotStudio HyperReality images and workflow](https://blogs.nvidia.com/blog/abb-robotics-omniverse/)

<!-- case: fanuc-virtual-commissioning | robotics | integration | Omniverse, Isaac, OpenUSD -->
<a name="fanuc-virtual-commissioning"></a>

### FANUC brings OpenUSD robot models into virtual production lines

**FANUC**

FANUC is adding Omniverse and Isaac to its virtual commissioning tools. Its OpenUSD robot models let engineers place robots in a digital twin of a factory.

**Published status.** NVIDIA reported integration work for manufacturing simulation.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: yaskawa-virtual-commissioning | robotics | integration | Omniverse, Isaac -->
<a name="yaskawa-virtual-commissioning"></a>

### Yaskawa brings production-line validation into virtual commissioning

**Yaskawa**

Yaskawa is adding Omniverse and Isaac to its tools so engineers can test robot tasks and entire production lines before deployment.

**Published status.** NVIDIA announced integration work.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: kuka-virtual-commissioning | robotics | integration | Omniverse, Isaac -->
<a name="kuka-virtual-commissioning"></a>

### KUKA validates robot workcells in physically accurate digital twins

**KUKA**

KUKA is using Omniverse libraries and Isaac simulation to test robot tasks and production lines in a digital twin before commissioning.

**Published status.** NVIDIA announced integration work.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: franka-groot | robotics | integration | GR00T, Isaac ecosystem -->
<a name="franka-groot"></a>

### Franka Robotics develops manipulation behaviors with GR00T workflows

**Franka Robotics**

Franka uses GR00T to simulate new robot behaviors, train policies and test how well they work.

**Published status.** NVIDIA disclosed the development workflow.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: neura-humanoids | robotics | demo | GR00T, Jetson Thor, Isaac ecosystem -->
<a name="neura-humanoids"></a>

### NEURA Robotics unveils humanoids built with Thor and GR00T workflows

**NEURA Robotics**

NEURA uses GR00T to simulate and train robot behaviors. It also unveiled next-generation humanoids that run on Jetson Thor.

**Published status.** NVIDIA identified robot demonstrations and development uses.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: humanoid-jetson | robotics | integration | Jetson Thor, GR00T, Isaac ecosystem -->
<a name="humanoid-jetson"></a>

### Humanoid adds Jetson Thor and trains robot behaviors with GR00T

**Humanoid**

Humanoid added Jetson Thor to its robot and uses GR00T to simulate, train and test robot behaviors.

**Published status.** NVIDIA disclosed the hardware integration and training workflow.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)

<!-- case: agibot-genie-sim | robotics | integration | Genie Sim 3.0, Isaac Sim, GR00T -->
<a name="agibot-genie-sim"></a>

### AGIBOT connects Genie Sim to Isaac Sim for humanoid development

**AGIBOT**

AGIBOT connected Genie Sim 3.0 to Isaac Sim. In a separate announcement, it said it had adopted GR00T N models.

**Published status.** The disclosures cover simulator integration and model adoption.

#### Official sources and media

- [NVIDIA · CES](https://nvidianews.nvidia.com/news/nvidia-releases-new-physical-ai-models-as-global-partners-unveil-next-generation-robots)
- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: universal-robots-skild | robotics | development | Skild Brain, Isaac ecosystem -->
<a name="universal-robots-skild"></a>

### Universal Robots and Skild AI bring shared intelligence to cobots

**Universal Robots · Skild AI**

Skild AI and Universal Robots aim to give industrial collaborative robots a shared policy they can use across tasks.

**Published status.** NVIDIA disclosed the partnership.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<!-- case: fieldai-cosmos | robotics | integration | Cosmos, Isaac -->
<a name="fieldai-cosmos"></a>

### FieldAI generates training data with Cosmos and tests robot policies in Isaac

**FieldAI**

FieldAI generates training data with Cosmos world models and tests general-purpose robot policies in Isaac simulations.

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

World Labs generates a scene with its world model and tests that scene in Isaac Sim. The announcement leaves the asset format and conversion steps unspecified.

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

Kamino runs physics simulations on the GPU. NVIDIA describes how Disney used the simulator to train Olaf to soften the sound of impacts and manage heat, and the BDX Droids to navigate.

#### Official sources and media

- [Walt Disney Imagineering](https://disneyexperiences.com/nvidia-gtc-olaf-robotic-character/)
- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

#### Related hands-on work

- [Compare Newton contact and friction](labs/newton-materials.md)

<!-- case: ptc-onshape-isaac | robotics | development | Onshape, OpenUSD, Isaac Sim -->
<a name="ptc-onshape-isaac"></a>

### PTC connects Onshape CAD to physically accurate robot simulation

**PTC · FANUC America**

PTC announced a workflow for checking Onshape robot designs in Isaac Sim. Engineers export the CAD model as OpenUSD. PTC named FANUC America among the participating teams.

**Published status.** PTC announced the design-to-simulation integration.

#### Official sources and media

- [NVIDIA · robotics](https://nvidianews.nvidia.com/news/nvidia-and-global-robotics-leaders-take-physical-ai-to-the-real-world)

<a name="engineering"></a>

## Engineering and healthcare

<!-- case: samsung-physicsnemo | engineering | integration | PhysicsNeMo, CUDA-X, cuDSS, cuEST -->
<a name="samsung-physicsnemo"></a>

### Samsung applies AI physics to chip-scale thermal and mechanical simulation

**Samsung Electronics**

Samsung feeds predicted effective material properties into GPU simulations. It is also working with NVIDIA libraries to speed up other steps in semiconductor engineering.

**Published status.** Published speedups apply to specific benchmarks, not general chip design.

To see how well a model can predict temperature, try the [heated part lab](labs/heat-operator.md). It is our own experiment with a simple part and does not reproduce Samsung's method.

#### Official sources and media

- [Samsung Electronics](https://semiconductor.samsung.com/kr/news-events/tech-blog/samsung-showcases-ai-driven-semiconductor-engineering-research-and-collaboration-with-nvidia-at-nvidia-ai-day-seoul-2026/)

<!-- case: honda-fluent | engineering | use | Ansys Fluent, Grace Blackwell -->
<a name="honda-fluent"></a>

### Honda accelerates vehicle aerodynamics with GPU-accelerated Fluent

**Honda**

Honda simulates airflow around vehicles with Synopsys Ansys Fluent running on NVIDIA Grace Blackwell.

**Published status.** NVIDIA reported a 34× improvement in its comparison with a CPU run.

#### Official sources and media

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: rivian-simulia | engineering | use | SIMULIA Abaqus, PowerFlow, NVIDIA accelerated computing -->
<a name="rivian-simulia"></a>

### Rivian uses GPU-accelerated SIMULIA tools for vehicle simulation

**Rivian · Dassault Systèmes**

Rivian runs Dassault Systèmes’ SIMULIA Abaqus and PowerFlow on NVIDIA infrastructure to simulate vehicle behavior.

**Published status.** NVIDIA identified an engineering application.

#### Official sources and media

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: ansys-virtual-wind-tunnel | engineering | integration | Omniverse, Ansys Fluent, Grace Hopper -->
<a name="ansys-virtual-wind-tunnel"></a>

### Ansys connects Fluent to an interactive virtual wind tunnel

**Ansys**

Ansys uses the Omniverse Blueprint for engineering digital twins to visualize the results of accelerated Fluent simulations.

**Published status.** NVIDIA published a high-resolution automotive simulation benchmark.

#### Official sources and media

- [NVIDIA · virtual wind tunnel](https://nvidianews.nvidia.com/news/nvidia-announces-omniverse-real-time-physics-digital-twins-with-industry-software-leaders)

<!-- case: cadence-ascendance | engineering | use | Cadence Fidelity, NVIDIA GPUs -->
<a name="cadence-ascendance"></a>

### Ascendance runs full aerodynamic studies with GPU-accelerated Cadence Fidelity

**Cadence · Ascendance**

Ascendance runs Cadence Fidelity on NVIDIA GPUs to study airflow during vertical takeoff and landing and evaluate hybrid electric propulsion.

**Published status.** NVIDIA described the engineering use and its time-to-result.

#### Official sources and media

- [NVIDIA · industrial software](https://nvidianews.nvidia.com/news/nvidia-and-global-industrial-software-giants-bring-design-engineering-and-manufacturing-into-the-ai-era)

<!-- case: ge-healthcare-autonomous-imaging | engineering | development | Isaac for Healthcare, Cosmos, Omniverse, Jetson -->
<a name="ge-healthcare-autonomous-imaging"></a>

### GE HealthCare and NVIDIA explore autonomous X-ray and ultrasound

**GE HealthCare**

GE HealthCare plans to use NVIDIA simulation tools, models and onboard computing to develop autonomous imaging systems.

**Published status.** The announcement covers development cooperation.

#### Official sources and media

- [GE HealthCare](https://investor.gehealthcare.com/news-releases/news-release-details/ge-healthcare-and-nvidia-reimagine-diagnostic-imaging-autonomous)

<!-- case: medtronic-holoscan | engineering | development | Holoscan, IGX, GI Genius AI Access -->
<a name="medtronic-holoscan"></a>

### Medtronic opens a path for developers to build real-time endoscopy AI

**Medtronic · Cosmo Pharmaceuticals**

Medtronic and Cosmo Pharmaceuticals announced plans to integrate Holoscan and IGX so third parties can develop and test software for GI Genius.

**Published status.** The 2023 announcement covers the platform and planned technology integration.

#### Official sources and media

- [Medtronic](https://news.medtronic.com/2023-03-22-Medtronic-to-boost-AI-innovation-with-new-platform-introduction)

<!-- case: applied-materials-ginestra | engineering | use | CUDA-X, Ginestra -->
<a name="applied-materials-ginestra"></a>

### Applied Materials speeds up physics-based materials trials with CUDA-X

**Applied Materials**

Engineers at Applied Materials use NVIDIA libraries to run Ginestra simulations faster so they can compare materials before testing physical samples.

**Published status.** NVIDIA reported up to 10× acceleration against CPU-only simulation for the stated comparison.

#### Official sources and media

- [NVIDIA · U.S. manufacturing](https://blogs.nvidia.com/blog/america-industrial-expansion-chip-production-jobs-local-suppliers/)

<!-- case: xrlabs-surgical-imaging | engineering | pilot | Holoscan, IGX Thor -->
<a name="xrlabs-surgical-imaging"></a>

### XRlabs brings real-time tracking and overlays to surgical imaging

**XRlabs · Lenox Hill Hospital**

XRlabs combines images and navigation data on Holoscan and IGX Thor to track instruments and overlay anatomy on the surgical view.

**Published status.** NVIDIA reported first-in-human use at Lenox Hill Hospital.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: rovex-patient-transport | engineering | integration | Jetson AGX Orin, Isaac Sim -->
<a name="rovex-patient-transport"></a>

### Rovex tests hospital stretcher robots in Isaac Sim

**Rovex**

Rovex tests hospital transport tasks and generates synthetic data in Isaac Sim. Its robots run on Jetson AGX Orin.

**Published status.** NVIDIA described the simulation and edge-computing workflow.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<a name="field"></a>

## Agriculture and construction

<!-- case: aigen-field-robots | field | use | Jetson Orin NX, Cosmos, Alchemy -->
<a name="aigen-field-robots"></a>

### Aigen powers solar field robots with Jetson and generates training data with Cosmos

**Aigen**

Aigen’s Element robots run on Jetson Orin NX. Its Alchemy world model uses field recordings and Cosmos.

**Published status.** NVIDIA disclosed both the onboard and training-data uses.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: bonsai-robotics-cosmos | field | integration | Cosmos, Bonsai World -->
<a name="bonsai-robotics-cosmos"></a>

### Bonsai Robotics prepares farm equipment for unfamiliar terrain in simulation

**Bonsai Robotics**

Bonsai World uses Cosmos and accelerated computing to recreate conditions that agricultural machines may encounter in the field.

**Published status.** NVIDIA reported simulation use for edge cases.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: burro-isaac-sim | field | use | Isaac Sim, field robot telemetry -->
<a name="burro-isaac-sim"></a>

### Burro improves farm robot autonomy with field data and Isaac Sim

**Burro**

Burro runs tests in Isaac Sim using data from its fleet to evaluate towing, transport and vegetation management.

**Published status.** NVIDIA reported more than 800 robots deployed across 17 countries.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)

<!-- case: bedrock-autonomous-excavators | field | use | Jetson, edge machine learning -->
<a name="bedrock-autonomous-excavators"></a>

### Bedrock deploys Jetson-powered excavators on commercial jobsites

**Bedrock Robotics**

Bedrock automates excavation by running machine learning models on Jetson inside the equipment.

**Published status.** The company reported deployments at commercial jobsites in Nevada and Texas.

#### Official sources and media

- [NVIDIA · GTC Washington, D.C.](https://blogs.nvidia.com/blog/america-safer-robots-grow-build-produce/)
