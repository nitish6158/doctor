import moment from 'moment';

/**
 * Normalize time to HH:mm (removes seconds if present)
 */
const normalizeTime = time =>
  moment(time, ['HH:mm', 'HH:mm:ss']).format('HH:mm');

/**
 * Convert local date + time to UTC (HH:mm)
 */
export const localToUTC = (date, time) => {
  return moment(
    `${date} ${normalizeTime(time)}`,
    'DD-MM-YYYY HH:mm',
  )
    .utc()
    .format('HH:mm');
};

/**
 * Convert UTC date + time to local (HH:mm)
 */
export const utcToLocal = (date, time) => {
  return moment
    .utc(
      `${date} ${normalizeTime(time)}`,
      'DD-MM-YYYY HH:mm',
    )
    .local()
    .format('HH:mm');
};

/**
 * Convert slot object to UTC (generic)
 */
export const convertSlotToUTC = (date, slot) => ({
  ...slot,
  fromTime: localToUTC(date, slot.fromTime),
  toTime: localToUTC(date, slot.toTime),
});

/**
 * For APIs that do NOT send date (DoctorCard case)
 * Assumes same-day slots (safe for availability lists)
 */
export const utcToLocalTime = (date, time) => {
  return moment
    .utc(`${date} ${normalizeTime(time)}`, 'DD-MM-YYYY HH:mm')
    .local()
    .format('HH:mm');
};

export const utcTimeOnlyToLocal = time => {
  return moment
    .utc(normalizeTime(time), 'HH:mm')
    .local()
    .format('HH:mm');
};



export const isWithinConsultationWindow = ({
  appointmentDate,
  startTime,
  endTime,
}) => {
  if (!appointmentDate || !startTime || !endTime) return false;

  // Combine date + time
  const sessionStart = moment(
    `${appointmentDate} ${startTime}`,
    'YYYY-MM-DD HH:mm',
  );

  const sessionEnd = moment(
    `${appointmentDate} ${endTime}`,
    'YYYY-MM-DD HH:mm',
  );

  const enableFrom = moment(sessionStart).subtract(15, 'minutes');
  const now = moment();

  return now.isSameOrAfter(enableFrom) && now.isBefore(sessionEnd);
};

export const utcDateTimeToLocal = (dateTime) => {
  if (!dateTime) return dateTime;

  return moment
    .utc(dateTime, 'DD-MM-YYYY HH:mm:ss')
    .local()
    .format('DD-MM-YYYY HH:mm:ss');
};