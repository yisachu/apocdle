/* Weapon database. Format (semicolon-delimited, one weapon per line):
   Name;Slot;Type;Class;Ammo;Capacity;Fire Modes;Attachments;Size
   Blank lines are ignored. Edit this file to add or change weapons. */
const RAW = `M1903 Springfield;Primary;Marksman Rifle;CIVILIAN, SURPLUS;.30-06 Springfield;5;Semi;Suppressor, Sight, Grip;2x7
M21;Primary;Marksman Rifle;MILITARY, POLICE;7.62mm NATO;20, 30;Semi;Suppressor, Sight, Grip;2x7
Model 788;Primary;Marksman Rifle;CIVILIAN;.44 Magnum;3;Semi;Suppressor, Grip;2x7
Model 788 Carbine;Primary;Marksman Rifle;CIVILIAN, POLICE;7.62mm NATO;3;Semi;Suppressor, Grip;2x6
Mosin-Nagant PU;Primary;Marksman Rifle;SOVIET;7.62mm Rimmed;5;Semi;Suppressor, Sight;2x7
MSG-90;Primary;Marksman Rifle;SPECIAL FORCES;7.62mm NATO;10, 20, 30;Semi;Suppressor, Sight, Grip;2x7
PSG-1;Primary;Marksman Rifle;SPECIAL FORCES;7.62mm NATO;10, 20, 30;Semi;Suppressor, Grip;2x7
Dragunov;Primary;Marksman Rifle;SOVIET;7.62mm Rimmed;10;Semi;Suppressor, Sight, Grip;2x7
VSS Vintorez;Primary;Marksman Rifle;SOVIET;9mm Subsonic;10, 20, 30;Semi;Suppressor, Sight, Grip;2x5
Mini-14;Primary;Rifle;CIVILIAN;5.56mm NATO;20, 30;Semi;Suppressor, Sight, Grip;2x6
Model 94;Primary;Rifle;CIVILIAN;.44 Magnum;11;Semi;Suppressor, Sight, Grip;2x6
Model 94 Ranger;Primary;Rifle;CIVILIAN;.357 Magnum;9;Semi;Suppressor, Sight, Grip;2x5
L96A1;Primary;Sniper Rifle;SPECIAL FORCES;7.62mm NATO;10;Semi;Suppressor, Grip;2x7
M40A1;Primary;Sniper Rifle;MILITARY;7.62mm NATO;5;Semi;Suppressor, Grip;2x7
Auto-5;Primary;Shotgun;CIVILIAN;12 Gauge Buckshot;5;Semi;Sight;2x6
Coach Gun;Primary;Shotgun;CIVILIAN;12 Gauge Buckshot;2;Semi;Sight;2x6
Maverick 88;Primary;Shotgun;CIVILIAN;12 Gauge Buckshot;8;Semi;Sight;2x6
Model 590;Primary;Shotgun;POLICE;12 Gauge Buckshot;8;Semi;Sight, Grip;2x6
SPAS-12;Primary;Shotgun;POLICE;12 Gauge Buckshot;8;Semi;Sight;2x5
AA-12;Primary;Shotgun;MILITARY;12 Gauge Buckshot;8, 20;Auto;Underbarrel;2x5
Boomstick Coach Gun;Primary;Shotgun;SPECIAL;12 Gauge Buckshot;2;Burst;Sight;2x5
Camp Carbine;Primary;Carbine;CIVILIAN;9mm Parabellum;15;Semi;Suppressor, Sight, Grip;2x5
Model 44;Primary;Carbine;CIVILIAN;.44 Magnum;10;Semi;Suppressor, Sight, Grip;2x6
Mosin-Nagant M44;Primary;Carbine;SOVIET;7.62mm Rimmed;5;Semi;Suppressor, Sight;2x6
M1 Carbine;Primary;Carbine;SURPLUS;.30 Carbine;15, 30;Semi;Suppressor, Sight, Grip;2x5
M2 Carbine;Primary;Carbine;SURPLUS;.30 Carbine;15, 30;Auto, Semi;Suppressor, Sight, Grip;2x6
M1 Thompson;Primary;Submachine Gun;SURPLUS;.45 ACP;20, 50;Auto, Semi;Suppressor, Sight, Grip;2x5
M3A1;Primary;Submachine Gun;SURPLUS;.45 ACP;30;Auto;Suppressor, Sight;2x4
MAT-49;Primary;Submachine Gun;SURPLUS;9mm Parabellum;32;Auto;Suppressor, Sight;2x4
MP5;Primary;Submachine Gun;POLICE;9mm Parabellum;30;Auto, Burst, Semi;Suppressor, Sight, Grip;2x4
MP 40;Primary;Submachine Gun;SURPLUS;9mm Parabellum;32;Auto, Semi;Suppressor, Sight;2x4
UMP45;Primary;Submachine Gun;POLICE;.45 ACP;25;Auto, Semi;Suppressor, Sight, Grip;2x4
PP-19 Bizon;Primary;Submachine Gun;SOVIET;9mm Soviet;64;Auto, Semi;Suppressor, Sight;2x5
PPSh-41;Primary;Submachine Gun;SOVIET;7.62mm Tokarev;35, 71;Auto;Sight;2x5
M4A1;Primary;Assault Carbine;SPECIAL FORCES;5.56mm NATO;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x6
SKS;Primary;Assault Carbine;SOVIET;7.62mm Soviet;10;Semi;Suppressor, Sight, Grip;2x6
XM177;Primary;Assault Carbine;SURPLUS;5.56mm NATO;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x5
AKS-74U;Primary;Assault Carbine;SOVIET;5.45mm Soviet;30, 45;Auto, Semi;Suppressor, Sight, Grip;2x5
Operator M4A1;Primary;Assault Carbine;SPECIAL;5.56mm NATO;20, 30;Auto, Semi;Suppressor, Grip;2x6
Patriot;Primary;Assault Carbine;SPECIAL;5.56mm NATO;20, 30, 100;Auto;N/A;2x4
AC-556;Primary;Assault Rifle;POLICE;5.56mm NATO;20, 30;Auto, Semi, Burst;Suppressor, Sight, Grip;2x6
AK-47;Primary;Assault Rifle;SOVIET;7.62mm Soviet;30, 40, 75;Auto, Semi;Suppressor, Sight, Grip;2x6
AKM;Primary;Assault Rifle;SOVIET;7.62mm Soviet;30, 40, 75;Auto, Semi;Suppressor, Sight, Grip;2x6
AUG;Primary;Assault Rifle;SPECIAL FORCES;5.56mm NATO;20, 30;Auto, Burst, Semi;Suppressor;2x5
L85A1;Primary;Assault Rifle;SPECIAL FORCES;5.56mm NATO;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x5
FAMAS;Primary;Assault Rifle;SPECIAL FORCES;5.56mm NATO;20, 30;Auto, Burst, Semi;Suppressor, Sight, Grip;2x5
M16A1;Primary;Assault Rifle;SURPLUS;5.56mm NATO;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x6
M16A2;Primary;Assault Rifle;MILITARY, POLICE;5.56mm NATO;20, 30;Burst, Semi;Suppressor, Sight, Grip;2x6
AK-74;Primary;Assault Rifle;SOVIET;5.45mm Soviet;30, 45;Auto, Semi;Suppressor, Sight, Grip;2x6
AS Val;Primary;Assault Rifle;SOVIET;9mm Subsonic;10, 20, 30;Auto, Semi;Sight, Grip;2x6
FAL;Primary;Battle Rifle;SPECIAL FORCES;7.62mm NATO;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x7
G3;Primary;Battle Rifle;SPECIAL FORCES;7.62mm NATO;10, 20, 30;Auto, Semi;Suppressor, Sight, Grip;2x7
M1 Garand;Primary;Battle Rifle;CIVILIAN, SURPLUS;.30-06 Springfield;8;Semi;Suppressor, Sight, Grip;2x7
M14;Primary;Battle Rifle;SURPLUS;7.62mm NATO;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x7
SVT-40;Primary;Battle Rifle;SOVIET;7.62mm Rimmed;10;Semi;Suppressor, Sight, Grip;2x7
M1918A2 BAR;Primary;Light Machine Gun;SURPLUS;.30-06 Springfield;20, 30;Auto, Semi;Suppressor, Sight, Grip;2x7
M1919A6;Primary;Light Machine Gun;SURPLUS;.30-06 Springfield;100;Auto;Sight;2x7
M249 SAW;Primary;Light Machine Gun;MILITARY;5.56mm NATO;100;Auto;Suppressor, Sight, Grip;2x7
M60;Primary;Light Machine Gun;SURPLUS;7.62mm NATO;100;Auto;Suppressor, Sight, Grip;2x7
RPK;Primary;Light Machine Gun;SOVIET;7.62mm Soviet;30, 40, 75;Auto, Semi;Suppressor, Sight, Grip;2x7
M249 Paratrooper;Primary;Light Machine Gun;MILITARY;5.56mm NATO;100;Auto;Suppressor, Sight, Grip;2x6
PKM;Primary;Light Machine Gun;SOVIET;7.62mm Rimmed;100;Auto;Suppressor, Sight, Grip;2x7
RPK-74M;Primary;Light Machine Gun;SOVIET;5.45mm Soviet;30, 45;Auto, Semi;Suppressor, Sight, Grip;2x7

Model 29;Secondary;Revolver;CIVILIAN;.44 Magnum;6;Semi;N/A;2x3
Python;Secondary;Revolver;CIVILIAN;.357 Magnum;6;Semi;Sight;2x3
Snubnose;Secondary;Revolver;CIVILIAN;.45 ACP;6;Semi;N/A;2x2
XMDS-1A;Secondary;Revolver;SPECIAL;Medical Darts;6;Semi;Sight;2x3
Desert Eagle;Secondary;Pistol;CIVILIAN;.44 Magnum;8;Semi;Suppressor, Sight, Laser;2x3
G17;Secondary;Pistol;POLICE;9mm Parabellum;17;Semi;Suppressor, Laser;2x3
Hi-Power;Secondary;Pistol;MILITARY, POLICE;9mm Parabellum;15;Semi;Suppressor, Laser;2x3
M9;Secondary;Pistol;MILITARY, POLICE;9mm Parabellum;15, 30;Semi;Suppressor, Laser;2x3
M1911;Secondary;Pistol;CIVILIAN;.45 ACP;7, 12;Semi;Suppressor, Laser;2x3
Makarov;Secondary;Pistol;SOVIET;9mm Soviet;8, 84;Semi;Suppressor;2x3
Model 459;Secondary;Pistol;CIVILIAN;9mm Parabellum;15;Semi;Suppressor, Laser;2x3
P38;Secondary;Pistol;CIVILIAN;9mm Parabellum;8;Semi;Suppressor;2x3
P220;Secondary;Pistol;MILITARY, POLICE;.45 ACP;10;Semi;Suppressor, Laser;2x3
SOCOM MK23;Secondary;Pistol;SPECIAL;.45 ACP;12, 17;Semi;N/A;2x3
M93R;Secondary;Machine Pistol;SPECIAL FORCES;9mm Parabellum;20, 30;Burst, Semi;Suppressor, Sight;2x3
MAC-10;Secondary;Machine Pistol;CIVILIAN;.45 ACP;30;Auto, Semi;Suppressor;2x3
Skorpion vz.65;Secondary;Machine Pistol;SOVIET;9mm Soviet;20, 30;Auto, Semi;Sight, Suppressor, Grip;2x3
TEC-9;Secondary;Machine Pistol;CIVILIAN;9mm Parabellum;20;Auto, Semi;Suppressor;2x3
M1911 F/A;Secondary;Machine Pistol;SPECIAL;.45 ACP;7, 12;Auto;Suppressor, Laser;2x3
Snake's MAC-10;Secondary;Machine Pistol;SPECIAL;.45 ACP;30;Auto, Semi;Sight, Grip;2x4
Sweeper Desert Eagle;Secondary;Machine Pistol;SPECIAL;.44 Magnum;8, 12;Auto;Suppressor, Sight;2x3
MP5K;Secondary;Submachine Gun;SPECIAL FORCES;9mm Parabellum;30;Auto, Semi;Suppressor, Sight;2x3
UZI;Secondary;Submachine Gun;SPECIAL FORCES;9mm Parabellum;20, 32;Auto, Semi;Suppressor, Sight, Grip;2x3
AO-46;Secondary;Submachine Gun;SOVIET;5.45mm Soviet;21;Auto;Sight, Grip;2x3
Rogue UZI;Secondary;Submachine Gun;SPECIAL;9mm Parabellum;20, 32;Auto, Semi;Suppressor, Sight, Grip;2x3
Lupara;Secondary;Shotgun;CIVILIAN;12 Gauge Buckshot;2;Semi;N/A;1x3
Broadside Lupara;Secondary;Shotgun;SPECIAL;12 Gauge Buckshot;2;Burst;N/A;1x3
Vagrant Lupara;Secondary;Shotgun;SPECIAL;12 Gauge Buckshot;3;Semi;N/A;1x3
Obrez Mosin-Nagant;Secondary;Short Rifle;SOVIET;7.62mm Rimmed;5;Semi;Suppressor, Sight;1x4
Trapper's Model 94;Secondary;Short Rifle;SPECIAL;.357 Magnum;9;Semi;Suppressor, Sight, Grip;2x4
OTs-14 Groza;Secondary;Assault Rifle;SOVIET;9mm Subsonic;10, 20, 30;Auto, Semi;Suppressor, Sight;2x5
Stunted AK-47;Secondary;Assault Rifle;SPECIAL;7.62mm Soviet;30, 40, 75;Auto, Semi;Suppressor, Sight;2x4

Avtomat Makarov;Secondary;Machine Pistol;SPECIAL;9mm Soviet;8, 84;Auto;Suppressor;2x2
M1918 Tankgewehr;Primary;Anti-Tank Rifle;SPECIAL, EVENT;13.2mm Anti-Tank;1;Semi;N/A;2x9
"Santa's Pig";Primary;Light Machine Gun;SPECIAL, EVENT;7.62mm Plastic Balls;700;Auto;Sight, Grip;2x7
Trooper M1919A6;Primary;Light Machine Gun;EVENT;.30-06 Springfield;100;Auto;Suppressor, Sight, Grip;2x7
AN-94;Primary;Assault Rifle;EVENT;5.45mm Soviet;30, 45;Burst, Auto, Semi;Sight, Grip;2x6`;
