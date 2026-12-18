export const profile = {
  name: "Alejandro Matilla Calvo",
  fullName: "Alejandro Matilla Calvo",
  portrait: "/images/portrait.webp",
  role: "Robotics & Mechanical Engineering Student",
  intro: "I study robotics and mechanical engineering at WPI. I’m graduating in 2028 and work on humanoid research, mechanical design, and my own robots.",
  description:
    "I am Alejandro Matilla Calvo. Born in Spain but living the dream studying in the US. I have been very keen on robotics from an early age, and now have the chance to develop more advanced projects studying at WPI. Currently, the projects I am most passionate about developing are GR-0X's NOVA and NAN-011, a humanoid with adaptable morphology and a quadbot trained on Isaac Lab.",
  location: "Greater Boston, Massachusetts",
  email: "alejandromatillacalvo@gmail.com",
  linkedin: "https://www.linkedin.com/in/alejandro-matilla-calvo-0438b7351/",
  graduation: "May 2028",
  publicationStatus:
    "I’m working toward my first publication.",
};

export const education = [
  {
    institution: "Worcester Polytechnic Institute",
    shortName: "WPI",
    location: "Worcester, Massachusetts",
    degree: "B.S. in Robotics Engineering & B.S. in Mechanical Engineering",
    period: "Expected May 2028",
    description:
      "I’m working toward two bachelor’s degrees at WPI: robotics engineering and mechanical engineering. My coursework covers mechanics, control, embedded systems, and sensor data analysis.",
    gpa: "4.00 / 4.00",
    courses: [
      "Thermodynamics",
      "Fluids",
      "Embedded Systems",
      "Heat Transfer",
      "Sensor Data Analysis",
    ],
    honors: "Dean’s List",
  },
];

export const projects = [
  {
    id: "adaptable-morphology",
    title: "GR0X humanoid",
    category: "research",
    eyebrow: "Undergraduate Robotics Research · WPI",
    period: "August 2026 — Present",
    status: "In progress",
    description:
      "At WPI’s ALMaS Research Group, I work on NOVA, a humanoid designed to change its body configuration for different tasks.",
    details: [
      "I design, 3D print, and assemble mechanical components for the robot.",
      "I use SolidWorks and FEA to check fit, range of motion, and structural integrity under load.",
      "I’m also working on reinforcement-learning navigation and control, progressing from teleoperation toward autonomy."
    ],
    sections: [
      {
        heading: "Why change the robot’s body?",
        body: "GR0X is studying how a humanoid could change its morphology to suit a task. A configuration that is useful for walking may not be the best one for lifting or reaching. NOVA uses an adjustable lower-body design to investigate those trade-offs. I joined the project in August 2026."
      },
      {
        heading: "My mechanical work",
        body: "I check assemblies in SolidWorks before parts are made, looking at tolerances, fit, and the motion we need. I use finite element analysis to evaluate parts against a minimum factor of safety of 2. PLA prototypes help catch fit problems before we make carbon-fiber-filament parts. I also work on manufacturing and assembly, including threaded inserts and machined aluminum extrusion."
      },
      {
        heading: "The team’s hardware",
        body: "The team built and tested one leg for NOVA v1. Those tests exposed strength and motion-limit problems, so the lower body was redesigned for NOVA v2. The current lower body is assembled, while the upper body is still in development."
      },
      {
        heading: "Control and the next stage",
        body: "My current research also includes learning-based navigation and control, with the longer-term goal of giving the robot higher-level task autonomy. The team has trained walking policies in Isaac Lab and tested them in simulation with changes in physical parameters and random pushes. Getting that control onto the physical robot is a separate stage: hardware limits, the emergency stop, and fault handling need to be validated before walking trials."
      }
    ],
    references: [
      {
        label: "ALMaS Research Group",
        url: "https://almaswpi.github.io/"
      }
    ],
    tags: ["Mechanical Design", "SolidWorks", "FEA", "Additive Manufacturing"],
    featured: true,
    art: "adaptive",
    image: "/images/projects/humanoid-leg-test-rig.webp",
    imageWidth: 1142,
    imageHeight: 1522,
    imageAlt:
      "Assembled humanoid leg with motors, wiring, and a foot mounted in an aluminum test frame.",
    imageCaption: "Humanoid leg extended vertically in its lab test rig.",
    gallery: [
      {
        src: "/images/projects/humanoid-leg-bent.webp",
        width: 1090,
        height: 1454,
        alt: "Humanoid leg mounted in the same aluminum test rig with the knee bent.",
        caption: "Humanoid leg in the test rig with the knee bent.",
      },
      {
        src: "/images/projects/humanoid-support-fea.webp",
        width: 437,
        height: 279,
        alt: "Finite element analysis view of a humanoid actuator support with a central circular opening.",
        caption: "FEA view of an actuator support.",
      },
      {
        src: "/images/projects/humanoid-mount-fea.webp",
        width: 512,
        height: 370,
        alt: "Finite element analysis view of a mounting plate with a large circular opening and bolt holes.",
        caption: "FEA view of a mounting plate.",
      },
      {
        src: "/images/projects/humanoid-circular-plate-fea.webp",
        width: 512,
        height: 333,
        alt: "Finite element analysis view of a circular plate with a central hole and perimeter openings.",
        caption: "FEA view of a circular structural plate.",
      },
      {
        src: "/images/projects/humanoid-simulation-view.webp",
        width: 1280,
        height: 591,
        alt: "Humanoid model shown in a simulation environment.",
        caption: "Humanoid model in a simulation view.",
      },
    ],
  },
  {
    id: "pneumatic-actuators",
    title: "Pneumatic valve",
    category: "research",
    eyebrow: "Undergraduate Mechanical Engineering Research · WPI Gateway Labs",
    period: "September 2025 — May 2026",
    status: "Research design",
    description:
      "I designed the full mechanical assembly of an electrically actuated pneumatic valve, using a heated TPU element to control an air channel.",
    details: [
      "I did the whole mechanical design, including the valve element and its casing.",
      "I worked through several heating methods, from a two-material strip to a wire embedded during printing.",
      "I tested how the TPU deformed as it heated and how airflow affected the response."
    ],
    sections: [
      {
        heading: "The mechanical design",
        body: "I worked with a mechanical engineering PhD student on the actuator, and I did the whole mechanical design of the valve and casing. My first version used a square casing, but it did not work well. I changed to a cylindrical casing, which worked better. The goal was to use thermal expansion to move the valve and control airflow."
      },
      {
        heading: "A two-material strip",
        body: "I first tried a strip made from PLA and TPU. The idea was that the two materials would expand by different amounts when heated, causing the strip to bend. It did bend, but the deformation was too small for the movement the valve needed."
      },
      {
        heading: "Heating the surface",
        body: "I then tried a TPU piece with a resistor printed on its surface. The problem was getting the heat into the TPU: too much of it went into the surrounding air instead of the part."
      },
      {
        heading: "Embedding the wire",
        body: "For the next version, I paused the print, placed a small-gauge wire inside the valve, and resumed printing around it. The fabrication process was straightforward. The wire heated up and the surrounding TPU expanded, so the heat was being applied from inside the part."
      },
      {
        heading: "The thermal challenge",
        body: "Heating the embedded wire made the TPU expand, but the actuation was slow. Adding more heat could melt the TPU around the wire without producing the movement I wanted. Air flowing through the valve also cooled the part, working against the heating used to actuate it."
      }
    ],
    tags: [
      "Autodesk Fusion",
      "Pneumatic Actuation",
      "TPU",
      "Thermal Expansion"
    ],
    featured: true,
    art: "pneumatic",
    image: "/images/projects/pneumatic-valve-flexible-element.webp",
    imageWidth: 785,
    imageHeight: 305,
    imageAlt:
      "CAD rendering of a four-armed valve element with a raised central section.",
    imageCaption: "Four-armed valve element in CAD.",
    gallery: [
      {
        src: "/images/projects/pneumatic-valve-operation-sketch.webp",
        width: 1920,
        height: 685,
        alt: "Two hand-drawn cross sections showing a valve element seated and deflected above a bottom opening.",
        caption: "Hand-drawn concept for closed and open valve positions.",
      },
      {
        src: "/images/projects/pneumatic-valve-housing.webp",
        width: 907,
        height: 700,
        alt: "CAD rendering of a cylindrical valve housing with a central port in its base.",
        caption: "Cylindrical valve housing and bottom port.",
      },
      {
        src: "/images/projects/pneumatic-valve-top-cover.webp",
        width: 551,
        height: 470,
        alt: "CAD rendering of a valve top cover with two connection bolts beside a central cylinder.",
        caption: "Top cover with two electrical connection bolts.",
      },
    ],
  },
  {
    id: "variable-contact-sole",
    title: "Humanoid foot sole",
    category: "research",
    eyebrow: "Humanoid Foot Design Research",
    period: null,
    status: "In progress",
    description:
      "I’m designing a humanoid foot sole whose effective contact area changes as the foot rolls through a step, with separate layers for sensing, cushioning, and ground contact.",
    details: [
      "I’m developing a modular sole with separate sensing, cushioning, and tread layers.",
      "I’m exploring a contact pattern that changes how the sole meets the ground during a step."
    ],
    sections: [
      {
        heading: "What the sole needs to do",
        body: "A humanoid foot changes its contact with the ground as it rolls from one part of a step to the next. I want the sole’s geometry to account for that motion, while keeping useful contact measurements and reducing impact on the robot’s sensors and joints."
      },
      {
        heading: "A modular design",
        body: "The design has separate sensing, cushion, and tread layers. The sensing layer is divided into regions so that each sensor has its own contact area. The cushion is intended to protect the sensors and reduce impact, and the tread is the part that meets the ground. Keeping these functions separate should make the sole easier to revise and test."
      },
      {
        heading: "What I’m developing next",
        body: "The current design uses a simpler regular tread pattern. I’m working toward a sinusoidal pattern that varies effective contact area as the foot rolls, with friction during the step as one of the design goals. The sensing plan is to connect the regions to an ESP controller and compare their readings to estimate the foot’s roll and pitch."
      }
    ],
    tags: [
      "Humanoid Robotics",
      "Modular Design",
      "Foot Sensing",
      "Contact Area",
    ],
    featured: false,
    art: "sole",
    image: "/images/projects/humanoid-sole-sinusoidal-model.webp",
    imageWidth: 550,
    imageHeight: 305,
    imageAlt:
      "Three-dimensional plot of a sinusoidal surface with contact-point paths shown above it.",
    imageCaption: "Sinusoidal contact-surface model and contact paths.",
    gallery: [
      {
        src: "/images/projects/humanoid-sole-layered-design.jpg",
        width: 1784,
        height: 2048,
        alt: "Hand-drawn modular sole design showing cushion, sensor, and tread layers, with side and top views.",
        caption:
          "Modular sole sketch showing the layers and current regular tread pattern.",
      },
    ],
  },
  {
    id: "nan-011",
    title: "Nan-011",
    category: "personal",
    eyebrow: "Personal Quadruped Robotics Project",
    period: "June 2026 — Present",
    status: "In progress",
    description:
      "Nan-011 is my quadruped robot project. I’ve designed its body and leg layout, and I’m working on compact electronics and simulation before autonomous control.",
    details: [
      "I designed the body and four-leg layout in CAD.",
      "I’m developing an electronics architecture that fits inside the body.",
      "I’m setting up Isaac Sim as a starting point for learning-based control."
    ],
    sections: [
      {
        heading: "Mechanical design",
        body: "I started with the robot’s overall shape: a rounded central body with four legs around it. The next constraint is packaging. The body needs to leave enough room for the electronics required to control the robot, so the mechanical layout and electronics architecture have to develop together."
      },
      {
        heading: "Simulation before autonomy",
        body: "I’ve set up multiple instances of Nan-011 in Isaac Sim. I’m using that scene as a starting point for reinforcement-learning control, with autonomous navigation and decision-making as the next goal."
      }
    ],
    tags: ["CAD", "Python", "Isaac Sim", "Reinforcement Learning"],
    featured: true,
    art: "humanoid",
    image: "/images/projects/nan-011-quadruped-cad.webp",
    imageWidth: 1282,
    imageHeight: 880,
    imageAlt:
      "CAD rendering of the Nan-011 quadruped with four legs around a rounded body.",
    imageCaption: "Nan-011 quadruped CAD model.",
    gallery: [
      {
        src: "/images/projects/nan-011-simulation-instances.webp",
        width: 879,
        height: 531,
        alt: "Simulation interface displaying many yellow Nan-011 quadruped models arranged on a grid.",
        caption: "Multiple quadruped instances in a simulation scene.",
      },
    ],
  },
  {
    id: "cnc-plotter",
    title: "Multicolor CNC Plotter",
    category: "personal",
    eyebrow: "Club Engineering Project",
    period: "September 2025 — May 2026",
    status: "Completed",
    description:
      "For this club CNC plotter, I designed the brackets that join the frame and a mechanism for tensioning the drive belt.",
    details: [
      "I designed brackets to join imperial and metric aluminum extrusions.",
      "I designed a belt-tensioning mechanism to help set up the drive belt."
    ],
    sections: [
      {
        heading: "Joining the frame",
        body: "Our club had both imperial and metric aluminum extrusions available. I designed brackets that could join them in the plotter’s frame, letting us use that existing stock in the build. The brackets worked well on the assembled machine."
      },
      {
        heading: "Setting up the drive belt",
        body: "I also designed a mechanism for tensioning the drive belt to help with its setup. Both the brackets and the tensioning mechanism worked well in the assembled plotter."
      },
      {
        heading: "My first larger build",
        body: "This was my first larger build. I worked on parts that had to fit the actual frame materials and drive system we were using, and then saw them used in the assembled plotter."
      }
    ],
    tags: [
      "CAD",
      "Mechanical Design",
      "Aluminum Extrusion",
      "Belt Drive"
    ],
    featured: false,
    art: "plotter",
    image: "/images/projects/cnc-plotter-workbench.jpg",
    imageWidth: 1599,
    imageHeight: 1200,
    imageAlt:
      "Multicolor CNC plotter on a lab workbench, showing its aluminum frame, marker carousel, and wired control electronics.",
    imageCaption:
      "Assembled multicolor CNC plotter with its marker carousel and control electronics.",
  },
  {
    id: "rbe-2001",
    title: "RBE 2001 — Parallel Manipulator",
    category: "coursework",
    eyebrow: "RBE 2001 · WPI",
    period: null,
    status: "Coursework project",
    description:
      "For RBE 2001, we built a two-servo parallel manipulator on a Romi robot to reach three shelf positions and move cubes between shelves.",
    details: [
      "I worked on the five-bar mechanism, its 2:1 gear reduction, and SolidWorks analysis.",
      "I refined the printed parts and adapted the assembly when the mounting holes did not match the reference model.",
      "I worked on the servo electronics and non-blocking inverse-kinematics control."
    ],
    sections: [
      {
        heading: "The task",
        body: "The manipulator had to reach three positions on a shelf and move cubes between shelves at different heights and positions. We used a five-bar linkage with two servos mounted at the base of a Romi chassis. A 2:1 gear reduction was part of the drive mechanism."
      },
      {
        heading: "From the model to the assembly",
        body: "In SolidWorks, I checked gear meshing, link lengths, reach, and assembly fit. FEA helped identify the most highly stressed link and check the factors of safety. Printed parts still needed several iterations to fit properly. During assembly, the actual Romi expansion plate’s mounting holes did not match the reference model, so the mounting arrangement needed to be adapted."
      },
      {
        heading: "Electronics and motion control",
        body: "The Romi communicated with a PCA9685 servo controller through SDA and SCL over I²C. A buck converter reduced the switched supply to 6 V. Non-blocking code used a checker-handler structure so the robot could keep updating servo positions while accepting console inputs. With inverse kinematics, we could command the end effector up, down, left, or right instead of setting each servo angle separately."
      }
    ],
    tags: [
      "Parallel Manipulators",
      "Inverse Kinematics",
      "SolidWorks",
      "FEA",
      "Romi",
      "Embedded Control",
    ],
    featured: false,
    art: "rbe2001",
    image: "/images/projects/rbe-2001-romi-assembly.webp",
    imageWidth: 546,
    imageHeight: 416,
    imageAlt:
      "CAD assembly of a two-servo parallel manipulator on a Romi chassis beside a three-level shelf.",
    imageCaption: "Romi-mounted parallel manipulator and target shelf in CAD.",
    gallery: [
      {
        src: "/images/projects/rbe-2001-geared-link-fea.webp",
        width: 975,
        height: 532,
        alt: "Finite element analysis view of a geared manipulator link, with a color contour and legend.",
        caption: "FEA view of a geared manipulator link.",
      },
      {
        src: "/images/projects/rbe-2001-bracket-fea.webp",
        width: 975,
        height: 543,
        alt: "Finite element analysis view of a bent structural bracket, with a color contour and legend.",
        caption: "FEA view of a structural bracket.",
      },
    ],
  },
  {
    id: "rbe-3001",
    title: "RBE 3001 — Vision-Guided Ball Sorting",
    category: "coursework",
    eyebrow: "RBE 3001 · WPI",
    period: null,
    status: "Coursework project",
    description:
      "In RBE 3001, our team used a camera and a robotic arm to find colored balls on a work surface and sort them into collection cups.",
    details: [
      "I worked with the team to bring computer vision, kinematics, and trajectory planning together.",
      "We shared progress each week and documented the final system in a demo video."
    ],
    sections: [
      {
        heading: "From camera detection to a pickup",
        body: "The camera detected colored balls on a checkered work surface. The arm then had to turn a detected target into a set of joint angles, move its gripper to the ball, and carry it to a collection cup. We combined computer vision, forward and inverse kinematics, and trajectory planning to carry out that sequence."
      },
      {
        heading: "Integrating the system",
        body: "The important part of the project was getting those pieces to work together on the actual arm. I worked in a small team, with weekly progress updates as we integrated the vision and motion control. The final demo brought the detection, pickup, and sorting sequence together; the photos show the workcell and the colored balls in their labeled cups."
      }
    ],
    tags: [
      "Computer Vision",
      "Forward & Inverse Kinematics",
      "Trajectory Planning",
    ],
    featured: false,
    art: "rbe3001",
    image: "/images/projects/rbe-3001-ball-sorting-workcell.webp",
    imageWidth: 907,
    imageHeight: 675,
    imageAlt:
      "Robotic arm positioned over colored balls on a checkered work surface.",
    imageCaption: "Vision-guided ball-sorting workcell.",
    gallery: [
      {
        src: "/images/projects/rbe-3001-arm-workbench.webp",
        width: 1425,
        height: 946,
        alt: "Robotic arm and gripper on a workbench beside a laptop and checkered work surface.",
        caption: "Robotic arm setup on the lab workbench.",
      },
      {
        src: "/images/projects/rbe-3001-sorted-balls.webp",
        width: 895,
        height: 1194,
        alt: "Red, orange, yellow, and green balls grouped in labeled cups beside the robotic arm.",
        caption: "Colored balls grouped in labeled collection cups.",
      },
    ],
  },
  {
    id: "rbe-3002",
    title: "RBE 3002 — Autonomous Navigation",
    category: "coursework",
    eyebrow: "RBE 3002 · WPI",
    period: "October 2026 — December 2026",
    status: "Coursework project",
    description:
      "For RBE 3002, our team programmed a LiDAR-equipped TurtleBot to explore an unknown maze, save its map, and navigate to an instructor-selected goal from an unknown starting pose.",
    details: [
      "I worked with two teammates on programming and control in ROS 2.",
      "We integrated SLAM Toolbox for mapping, A* for path planning, and Adaptive Monte Carlo Localization (AMCL) for pose estimation on the saved map."
    ],
    sections: [
      {
        heading: "Mapping with frontier exploration",
        body: "While SLAM Toolbox updated the map, we grouped frontiers at the boundary between known free space and unexplored cells. We ranked the groups by size and distance, then picked a reachable goal on the obstacle-inflated map. If a frontier scored at least twice as high as the current target, the explorer canceled the controller’s active path and replanned. Once exploration was complete, the robot saved the map and returned to its starting position."
      },
      {
        heading: "Risk-aware planning and control",
        body: "The A* planner used a cost map that penalized paths close to walls, encouraging routes through the centers of corridors and intersections. The controller also monitored live LiDAR readings. If the robot got too close to a wall, it stopped and checked that the space behind it was clear before backing up."
      },
      {
        heading: "Localizing from an unknown pose",
        body: "AMCL started with particles spread across the saved map. The TurtleBot drove slowly and turned when LiDAR detected an obstacle ahead. Once uncertainty in position and heading fell below the confidence thresholds, the robot planned a route to the goal on the saved map."
      },
      {
        heading: "Results on the physical TurtleBot",
        body: "The team mapped both mazes, with at most one minor bump per mapping run. The fastest small-maze mapping run took 112 seconds. In the large-maze localization run shown below, the pose estimate converged in about 20 seconds. We reached the goal without bumps during the localization trials."
      }
    ],
    tags: ["ROS 2", "SLAM Toolbox", "A* Search", "AMCL", "LiDAR"],
    featured: false,
    art: "rbe3002",
    image: "/images/projects/rbe-3002-slam-large-map.webp",
    imageWidth: 641,
    imageHeight: 831,
    imageAlt: "Live SLAM visualization of a large maze, with mapped walls, the TurtleBot pose, and its exploration trail.",
    imageCaption: "SLAM Toolbox mapping the large maze during autonomous exploration.",
    gallery: [
      {
        src: "/images/projects/rbe-3002-localization-5s.webp",
        width: 641,
        height: 831,
        alt: "Large maze after five seconds of localization, with purple pose particles spread through multiple corridors.",
        caption: "AMCL at 5 seconds. Purple particles show possible robot positions and headings.",
      },
      {
        src: "/images/projects/rbe-3002-localization-20s.webp",
        width: 641,
        height: 831,
        alt: "Large maze after 20 seconds of localization, with the pose estimate concentrated near the lower corridor.",
        caption: "AMCL at 20 seconds. The pose estimate has converged near the lower corridor.",
      },
    ],
  },
  {
    id: "moon-rover",
    title: "Moon Rover",
    category: "coursework",
    eyebrow: "ME-3902 · Project-Based Experimentation · WPI",
    period: null,
    status: "ME-3902 Project-Based Experimentation",
    description:
      "In two weeks, my teammate and I built a small rover prototype for a lunar crater scouting scenario. The rover was designed to detect landing, deploy a camera, then find and approach an AprilTag standing in for a target of interest.",
    details: [
      "Led the two-person team and developed the rover’s MicroPython code and software architecture.",
      "Worked on the electronics and wiring, integrating the camera, ultrasonic rangefinder, and motor drivers with a Raspberry Pi Pico 2.",
      "Helped my teammate, Michael Farah, with CAD for the rover and its camera deployment mechanism."
    ],
    sections: [
      {
        heading: "From descent to target search",
        body: "We used an ultrasonic rangefinder to monitor the rover’s height during a simulated descent. After the controller detected landing, a stepper motor turned a lead screw to raise the camera carriage. The rover then turned to scan for an AprilTag. Once the camera detected the tag, the controller aligned the rover with it and drove toward it."
      },
      {
        heading: "Electronics and mission control",
        body: "I organized the software around separate modules for sensing, camera communication, deployment, wheel control, and navigation. A mission state machine coordinated those modules on the Pico 2. The OpenMV camera sent tag readings over UART, and separate motor drivers handled the two DC drive motors and the deployment stepper."
      },
      {
        heading: "Calibration and prototype scope",
        body: "We calibrated the ultrasonic rangefinder and the camera’s tag-based distance estimate. The indoor prototype used a printed AprilTag as a stand-in for a scouting target. Adding onboard lighting would let us test detection under the low-light conditions that motivated the project."
      }
    ],
    references: [
      { label: "Moon Rover source code on GitHub", url: "https://github.com/Alejandro-Matilla/Moon_Rover" }
    ],
    tags: ["MicroPython", "Raspberry Pi Pico 2", "OpenMV", "AprilTag", "CAD"],
    featured: false,
    art: "moon-rover",
    image: "/images/projects/moon-rover-prototype.webp",
    imageWidth: 480,
    imageHeight: 640,
    imageAlt: "Three-quarter view of the white four-wheel Moon Rover prototype with its upright camera mast.",
    imageCaption: "Assembled Moon Rover prototype with the camera mast and onboard electronics.",
    gallery: [
      {
        src: "/images/projects/moon-rover-overhead.webp",
        width: 640,
        height: 480,
        alt: "Overhead view of the Moon Rover, showing the chassis, four wheels, and camera mast.",
        caption: "Overhead view of the prototype chassis and component layout."
      },
      {
        src: "/images/projects/moon-rover-assembly.jpg",
        width: 842,
        height: 652,
        alt: "CAD drawing of the assembled four-wheel Moon Rover and its upright camera mast.",
        caption: "Rover assembly drawing with the camera mast mounted on the chassis."
      },
      {
        src: "/images/projects/moon-rover-camera-mast.jpg",
        width: 1670,
        height: 1250,
        alt: "CAD drawing of the camera carriage, guide channels, and lead screw.",
        caption: "Camera deployment assembly. The guide channels constrain the carriage as the lead screw moves it."
      },
      {
        src: "/images/projects/moon-rover-wiring.jpg",
        width: 2048,
        height: 1448,
        alt: "Wiring schematic showing the Pico, OpenMV camera, rangefinder, and wheel and stepper motor drivers.",
        caption: "Electronics schematic for sensing, camera communication, drive motors, and the deployment stepper."
      }
    ]
  },
];

export const publications = [];

export const experience = [
  {
    id: "id-tech",
    title: "Robotics Instructor",
    organization: "iD Tech · MIT campus",
    location: "Boston, Massachusetts",
    period: "June 2026 — August 2026",
    description:
      "I taught robotics at iD Tech’s MIT campus during the summer of 2026.",
    details: [
      "I taught VEX robot design, construction, programming, and autonomous and driver-controlled operation.",
      "I helped students troubleshoot mechanical and programming problems during multi-day projects.",
      "I adapted the lessons to students with different experience levels and ways of learning.",
    ],
  },
  {
    id: "stem-tutor",
    title: "STEM Tutor",
    organization: "STEM tutoring",
    location: "Madrid, Spain",
    period: "January 2023 — June 2025",
    description:
      "I tutored high-school students in physics, mathematics, technical drawing, and chemistry.",
    details: [
      "I worked through physics, mathematics, technical drawing, and chemistry problems with students.",
      "I focused on understanding the method behind a solution, especially in mechanics and mathematics.",
      "I adjusted explanations and examples to the student rather than using the same approach every time.",
    ],
  },
];

export const skills = [
  {
    label: "Mechanical & Fabrication",
    items: ["SolidWorks", "AutoCAD", "Autodesk Fusion", "Onshape", "FEA", "Soldering", "3D Printing"],
  },
  {
    label: "Programming & Robotics",
    items: ["Python", "C++", "Java", "MATLAB", "Linux", "Git", "Embedded Systems", "ROS 2", "Isaac Sim", "Isaac Lab"],
  },
  {
    label: "Languages",
    items: [
      "Spanish · Native",
      "English · Proficient",
      "French · Advanced",
      "Italian · Competent",
    ],
  },
];
