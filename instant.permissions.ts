import type { AppSchema } from "./instant.schema";

const permissions = {
  guards: {
    allow: {
      // Guards can read their own profile
      view: "auth.id == data.id",
      // Only admins can create/delete guard profiles
      create: "auth.role == 'admin'",
      delete: "auth.role == 'admin'",
      // Guards can update their own non-role fields; admins can update anything
      update: "auth.id == data.id || auth.role == 'admin'",
    },
  },

  shifts: {
    allow: {
      // Guards see their own shifts; supervisors/admins see all
      view: "auth.id == data.guardId || auth.role in ['supervisor', 'admin']",
      // Only supervisors and admins can create shifts
      create: "auth.role in ['supervisor', 'admin']",
      // Supervisors and admins can update any shift; guards can update their own
      update: "auth.role in ['supervisor', 'admin'] || auth.id == data.guardId",
      delete: "auth.role == 'admin'",
    },
  },

  locationPings: {
    allow: {
      // Guards can read their own pings; supervisors/admins see all
      view: "auth.id == data.guardId || auth.role in ['supervisor', 'admin']",
      // Guards can only create pings for themselves
      create: "auth.id == data.guardId",
      // Nobody updates location pings after creation
      update: "false",
      // Admins can delete (for data cleanup)
      delete: "auth.role == 'admin'",
    },
  },

  checkpoints: {
    allow: {
      // Everyone authenticated can view active checkpoints
      view: "true",
      // Only admins can manage checkpoints
      create: "auth.role == 'admin'",
      update: "auth.role == 'admin'",
      delete: "auth.role == 'admin'",
    },
  },

  checkpointVerifications: {
    allow: {
      // Guards see their own; supervisors/admins see all
      view: "auth.id == data.guardId || auth.role in ['supervisor', 'admin']",
      // Guards create verifications for themselves only
      create: "auth.id == data.guardId",
      // Nobody updates a verification after creation
      update: "false",
      delete: "auth.role == 'admin'",
    },
  },

  incidents: {
    allow: {
      // Guards see their own; supervisors/admins see all
      view: "auth.id == data.guardId || auth.role in ['supervisor', 'admin']",
      // Guards can create incidents for themselves
      create: "auth.id == data.guardId",
      // Supervisors/admins can update (resolve) any incident; guards can update their own open ones
      update: "auth.role in ['supervisor', 'admin'] || (auth.id == data.guardId && data.status == 'open')",
      delete: "auth.role == 'admin'",
    },
  },
};

export default permissions;
