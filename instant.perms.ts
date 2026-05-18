const permissions = {
  guards: {
    allow: {
      view: "true",
      create: "true",
      update: "true",
      delete: "true",
    },
  },
  shifts: {
    allow: {
      view: "true",
      create: "true",
      update: "true",
      delete: "true",
    },
  },
  locationPings: {
    allow: {
      view: "true",
      create: "true",
      update: "false",
      delete: "true",
    },
  },
  checkpoints: {
    allow: {
      view: "true",
      create: "true",
      update: "true",
      delete: "true",
    },
  },
  checkpointVerifications: {
    allow: {
      view: "true",
      create: "true",
      update: "false",
      delete: "true",
    },
  },
  incidents: {
    allow: {
      view: "true",
      create: "true",
      update: "true",
      delete: "true",
    },
  },
};

export default permissions;
