/** Where the player's character is, from the MUD's room_entered message */
export interface RoomContext {
  role: 'researcher' | 'visitor'
  roomType: string // the room's kind in the layout; `micro_world` for a lab, which locks the capture
  roomId: string | null // the room's id in the institute's layout
  name: string
}

/** Viz preset fields that map to React hook setters */
export interface VizPreset {
  primary_axis?: string
  gradient?: string
  window?: string
  clustering_schema?: string
  top_routes?: number
}

/** OOB room_entered payload from Evennia */
export interface RoomEnteredPayload {
  room?: string | null // the room's id in data/institute/layout.yaml
  name?: string
  room_type: string
  role: string
  login?: boolean // sent at login, not by walking in
  session_id?: string | null
  clustering_schema?: string
  viz_preset?: VizPreset
}

/** OOB room_left payload from Evennia */
export interface RoomLeftPayload {
  room?: string | null
  room_type: string
}
