// ─── fixed demo scenarios (same every time — non-paying users can't reload for new ones) ──
export const DEMO_SCENARIOS = {
  ctaf: {
    scenario_type: 'ctaf', airport_id: 'KAUN', airport_name: 'Auburn', airport_state: 'CA',
    ctaf: '122.7', runway: '7', pattern: 'left',
    aircraft_type: 'Cessna 172', callsign_display: 'N4521H',
    callsign_spoken: 'November four five two one Hotel', approach_direction: 'south',
    steps: [
      { index: 0, phase: 'inbound_10',  situation: 'You are 10 miles south of Auburn at 3,400 ft MSL, inbound for landing. Runway in use is 7, left traffic. Wind is 070 at 8 knots. CTAF is 122.7.', hint: 'Say: "Auburn traffic", callsign, distance and direction, intentions, runway.' },
      { index: 1, phase: 'entering_45', situation: 'You are entering the 45° to the left downwind for Runway 7 at Auburn.', hint: 'Say: "Auburn traffic", callsign, "entering 45 left downwind", runway, "Auburn".' },
      { index: 2, phase: 'base',        situation: 'You are turning left base for Runway 7 at Auburn.', hint: 'Say: "Auburn traffic", callsign, "left base runway 7", "Auburn".' },
      { index: 3, phase: 'final',       situation: 'You are turning final for Runway 7 at Auburn, full stop.', hint: 'Say: "Auburn traffic", callsign, "final runway 7", full stop, "Auburn".' },
      { index: 4, phase: 'clear_runway',situation: 'You have landed and are clear of Runway 7 at Auburn.', hint: 'Say: "Auburn traffic", callsign, "clear of runway 7", "Auburn".' },
    ],
  },
  classd: {
    scenario_type: 'classd', airport_id: 'KRDM', airport_name: 'Redmond', state: 'OR',
    tower_freq: '124.5', ground_freq: '121.8', runway: '5', pattern: 'left', hold_short_candidates: ['11', '29'], hold_short_runway: '11',
    aircraft_type: 'Cessna 172', callsign_display: 'N4521H',
    callsign_spoken: 'November four five two one Hotel',
    position: 'the general aviation ramp',
    departure_intention: 'northbound departure',
    atis: { letter: 'Bravo', phonetic: 'bravo', wind_dir: '050', wind_speed: 10, visibility: '10', sky: 'clear', altimeter: '30.02', active_runway: '5' },
  },
  classdarrival: {
    scenario_type: 'classdarrival', airport_id: 'KPAO', airport_name: 'Palo Alto', state: 'CA',
    tower_freq: '118.6', ground_freq: '125.0', runway: '13', pattern: 'left',
    aircraft_type: 'Cessna 172', callsign_display: 'N4521H',
    callsign_spoken: 'November four five two one Hotel',
    atis: { letter: 'Alpha', phonetic: 'alpha', wind_dir: '130', wind_speed: 8, visibility: '10', sky: 'clear', altimeter: '29.98', active_runway: '13' },
    approach_direction: 'southeast', approach_distance: 10, approach_altitude: 3200, parking_destination: 'GA ramp',
  },
  flightfollowing: {
    scenario_type: 'flight_following', facility_name: 'NorCal Approach', facility_freq: '125.4',
    altimeter_station: 'Sacramento', aircraft_type: 'Cessna 172',
    callsign_display: 'N4521H', callsign_spoken: 'November four five two one Hotel',
    destination_name: 'Sacramento Executive', destination_id: 'KSAC',
    position_reference: 'Auburn', position_direction: 'south', position_distance: 12,
    altitude: 6500, altimeter: '30.04',
  },
}
