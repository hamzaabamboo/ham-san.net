export type EventernoteEvent = {
  id: string;
  title: string;
  url: string;
  dateText: string;
  dateKey: string;
  nextUntil?: number;
  venue: string;
  venueUrl: string | undefined;
  artists: string[];
};

export type RankedItem = {
  name: string;
  count: number;
  href?: string;
  totalEvents?: number;
  eventDates?: string[];
};

export type MonthlyItem = {
  month: string;
  count: number;
};

export type YearlyItem = {
  year: string;
  count: number;
  cumulative: number;
};

export type EventernoteProfile = {
  username: string;
  displayName: string;
  bio: string;
  following: number;
  followers: number;
  profileEventCount: number;
  favoriteArtists: RankedItem[];
  avatarUrl: string | undefined;
};

export type DateWindowItem = {
  label: string;
  count: number;
};

export type DailyActivityItem = {
  date: string;
  count: number;
};

export type CumulativeArtistItem = {
  month: string;
  values: RankedItem[];
};

export type WeekendStats = {
  totalWeekends: number;
  weekendsWithEvents: number;
  weekendPercentage: number;
  weekendEventCount: number;
  weekendEventPercentage: number;
  weekdayEventCount: number;
  weekdayEventPercentage: number;
};

export type MultiEventDayStats = {
  daysWithMultipleEvents: number;
  daysWithMultipleEventsPercentage: number;
  daysWithMultipleVenues: number;
  daysWithMultipleVenuesPercentage: number;
  totalDaysWithEvents: number;
  maxEventsInDay: number;
  maxEventsInDayDate?: string;
  maxVenuesInDay: number;
  maxVenuesInDayDate?: string;
};

export type StreakItem = {
  currentStreak: number;
  longestStreak: number;
  currentStreakStartDate?: string;
  currentStreakEndDate?: string;
  longestStreakStartDate?: string;
  longestStreakEndDate?: string;
  isActive: boolean;
};

export type FavoriteArtistAttendanceItem = {
  name: string;
  attended: number;
  missed: number;
  total: number;
  pct: number;
};

export type EventernoteReport = {
  profile: EventernoteProfile;
  events: EventernoteEvent[];
  attendedEvents: EventernoteEvent[];
  nextEvents: EventernoteEvent[];
  recentEvents: EventernoteEvent[];
  topArtists: RankedItem[];
  topVenues: RankedItem[];
  monthlyBreakdown: MonthlyItem[];
  yearlyBreakdown: YearlyItem[];
  weekdayBreakdown: RankedItem[];
  monthOfYearBreakdown: RankedItem[];
  dateWindows: DateWindowItem[];
  dailyActivity: DailyActivityItem[];
  cumulativeFavoriteArtists: CumulativeArtistItem[];
  totalEvents: number;
  uniqueVenues: number;
  uniqueArtists: number;
  totalArtistAppearances: number;
  activeDays: number;
  totalDaysInRange: number;
  daysSpentPercentage: number;
  avgEventsPerMonth: number;
  eventsWithoutFavorites: number;
  eventsWithoutFavoritesPercentage: number;
  multiEventDays: number;
  maxEventsInDay?: RankedItem;
  maxVenuesInDay?: RankedItem;
  weekendStats: WeekendStats;
  multiEventDayStats: MultiEventDayStats;
  streaks: {
    daily: StreakItem;
    weekly: StreakItem;
  };
  favoriteArtistAttendance: FavoriteArtistAttendanceItem[];
  attendanceIncomplete: boolean;
  calendarIncomplete?: boolean;
  calendarRetryDelay?: number;
  weekendEvents: number;
  weekdayEvents: number;
  busiestMonth?: MonthlyItem;
  favoriteDay?: RankedItem;
  dateRange?: string;
  countedAt: number;
  nextChange: number;
  fetchedAt: string;
  cached: boolean;
};
