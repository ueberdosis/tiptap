// This is a workaround as vite fails to resolve the environment variables
export const variables = {
  collabRooms: import.meta.env.VITE_COLLAB_ROOMS,
}
