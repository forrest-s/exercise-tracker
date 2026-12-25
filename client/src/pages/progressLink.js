// names can hold any character, so they go in the query and not in the path
export const progressLink = name => `/progress/exercise?${new URLSearchParams({ name })}`
