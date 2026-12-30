import ReactGA from 'react-ga4';

export const GA_CATEGORIES = {
  USER: "User",
  SYSTEM: "System",
  MY_STATS: 'My Stats',
  SEARCH: 'Search',
  IMAGE_CARD: 'ImageCard',
  GrowerSearch: 'GrowerSearch',
};

export const GA_ACTIONS = {
  REGISTER: "Register",
  LOGIN: "Login",
  LOGOUT: "Logout",
  ADD_PUMPKIN: "Add Pumpkin",
  DELETE_PUMPKIN: "Delete Pumpkin",
  EDIT_PUMPKIN: "Edit Pumpkin",
  ADD_MEASUREMENT: "Add Measurement",
  ERROR: "Error",
  EMAIL_LOGIN: "Email Login",
  GOOGLE_LOGIN: "Google Login",
  DELETE_ACCOUNT: "Delete Account",
  UPDATE_PREFERENCES: "Update Preferences",
  EXPORT_DATA: "Export Data",
  EDIT_GROWER_ID: 'edit_grower_id',
  CONFIRM_GROWER_ID: 'confirm_grower_id',
  NAVIGATE_PUMPKIN_DETAILS: 'navigate_pumpkin_details',
  PERFORM_SEARCH: 'perform_search',
  SEARCH_CLICK: 'search_click',
  DOWNLOAD_SUCCESS: 'Download_Success',
  DOWNLOAD_FAILURE: 'Download_Failure',
  SHARE_SUCCESS: 'Share_Success',
  SHARE_FAILURE: 'Share_Failure',
  DELETE_SUCCESS: 'Delete_Success',
  DELETE_FAILURE: 'Delete_Failure',
  Search_Initiated: 'Search_Initiated',
  Fetch_Suggestions_Success: 'Fetch_Suggestions_Success',
  Fetch_Suggestions_Failure: 'Fetch_Suggestions_Failure',
  Pumpkin_Data_Fetched: 'Pumpkin_Data_Fetched',
  Pumpkin_Data_Error: 'Pumpkin_Data_Error',
  Grower_Selected: 'Grower_Selected',
  Grower_Confirmed: 'Grower_Confirmed',
};

// Never send exception messages, dynamic route parameters or URLs to Analytics.
export function trackError(error, method, category = GA_CATEGORIES.SYSTEM, action = GA_ACTIONS.ERROR) {
  const source = typeof method === 'string' && /^[A-Za-z][A-Za-z. -]*$/.test(method) ? method : 'Application';
  const code = typeof error?.code === 'string' && /^[a-z-]+(?:\/[a-z-]+)?$/.test(error.code)
    ? error.code : 'unknown';
  ReactGA.event({
    category: Object.values(GA_CATEGORIES).includes(category) ? category : GA_CATEGORIES.SYSTEM,
    action: Object.values(GA_ACTIONS).includes(action) ? action : GA_ACTIONS.ERROR,
    label: `${source} - ${code}`,
  });
}

// Function for sending user events to Google Analytics
export function trackUserEvent(action, method) {
  ReactGA.event({
    category: GA_CATEGORIES.USER,
    action: action,
    label: method,
  });
}
