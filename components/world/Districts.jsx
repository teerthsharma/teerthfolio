"use client";

// The land: the terrain (lib/world/terrain.js as one mesh), and every
// landform built on it from components/world/land/*. Mounted by Scene.jsx.

import { Suspense } from "react";
import Atoll from "./land/Atoll";
import Basalt from "./land/Basalt";
import Bergs from "./land/Bergs";
import BlueIce from "./land/BlueIce";
import Cenotes from "./land/Cenotes";
import CoastWater from "./land/coast/Water";
import Promenade from "./land/coast/Promenade";
import Covenant from "./land/Covenant";
import Crevasse from "./land/Crevasse";
import Delta from "./land/Delta";
import Dunes from "./land/Dunes";
import Floes from "./land/Floes";
import Fountain from "./land/Fountain";
import FountainRise from "./land/FountainRise";
import GoogleRange from "./land/GoogleRange";
import Highway from "./land/Highway";
import Hoodoos from "./land/Hoodoos";
import Hut from "./land/Hut";
import IceDam from "./land/IceDam";
import LabAnomalies from "./life/anomalies/LabAnomalies";
import MeltLake from "./land/MeltLake";
import Moat from "./land/Moat";
import MoatFloes from "./land/MoatFloes";
import MujoRush from "./land/MujoRush";
import Nunatak from "./land/Nunatak";
import OilRig from "./land/OilRig";
import Press from "./land/Press";
import RegionAir from "./land/Regions";
import Rookery from "./land/Rookery";
import Sastrugi from "./land/Sastrugi";
import SealColony from "./life/SealColony";
import SeaStacks from "./land/SeaStacks";
import Shelf from "./land/Shelf";
import Terrain from "./land/Terrain";
import Triton from "./land/Triton";

export default function Districts() {
  return (
    <>
      <Suspense fallback={null}><Terrain /></Suspense>
      <RegionAir />
      <Moat />
      <MoatFloes />
      <Floes />
      <Fountain />
      <FountainRise />
      <GoogleRange />
      <Highway />
      <Triton />
      <IceDam />
      <Suspense fallback={null}><MujoRush /></Suspense>
      <Covenant />
      <OilRig />
      <Press />
      <Shelf />
      <Crevasse />
      <BlueIce />
      <Nunatak />
      <Sastrugi />
      <Hut />
      <Rookery />
      <Delta />
      <MeltLake />
      <Bergs />
      <Dunes />
      <Hoodoos />
      <Cenotes />
      <Basalt />
      <SeaStacks />
      <Atoll />
      <CoastWater />
      <Promenade />
      <LabAnomalies />
      <SealColony />
    </>
  );
}
