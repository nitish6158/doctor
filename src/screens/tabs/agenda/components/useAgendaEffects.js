import { useEffect } from 'react';
import moment from 'moment';

export const useAgendaEffects = ({
  locationArr,
  setIsLocationModalVisible,
  isRepeat,
  addAvailabilitySelectedDate,
  setSelectedDates,
  setMarkedDates,
  setWeekInitialized,
  weekInitialized,
  isMyAvailabilityTabActive,
  fetchMyAvailability,
  addAvailabilityInProgress,
  blockAvailabilityInProgress,
  props,
  handleDiscard,
  showToastModal,
  setBlockAvailabilityInProgress,
  selectedSlot,
  setSelectedSlot,
  setBlockStartTime,
  setBlockEndTime,
  setReason,
  setBlockTimeSlotId,
  selectedDate,
  formatedDate,
  setSelectedBlockStartDate,
  setSelectedBlockEndDate,
  setClinic,
  clinicForTeam,
  setClinicForTeam,
  t,
  fetchMyTeam,
  setEditModalOpen,
  setRemoveSlotModalVisible,
  selectedDateForTeamAvailability,
  responseCodeOfBlockAvailabilityByDate,
}) => {
  const today = new Date().toISOString().split("T")[0];

  // useEffect(() => {
  //   if (props.GlobalSelectedClinicId == 0 && (!locationArr || locationArr?.length == 0)) {
  //     setIsLocationModalVisible(true)
  //   }
  // }, [locationArr,props.GlobalSelectedClinicId])

  useEffect(() => {
    if (isRepeat === 1) {
      const singleDate = [addAvailabilitySelectedDate];
      setSelectedDates(singleDate);
      setMarkedDates({ [singleDate[0]]: { selected: true, selectedColor: '#4F8EF7' } });
      setWeekInitialized(false);
    }
    else if (isRepeat === 3 && !weekInitialized) {
      const startOfWeek = moment(addAvailabilitySelectedDate);
      const weekDates = Array.from({ length: 7 }, (_, i) =>
        startOfWeek.clone().add(i, 'days').format('YYYY-MM-DD')
      );
      setSelectedDates(weekDates);
      setMarkedDates(
        weekDates.reduce((acc, date) => {
          acc[date] = { selected: true, selectedColor: '#4F8EF7' };
          return acc;
        }, {})
      );
      setWeekInitialized(true);
    }
  }, [isRepeat, addAvailabilitySelectedDate]);

  useEffect(() => {
    if (isMyAvailabilityTabActive) {
      console.log("Availability hit hui he auto with clinic id", props.GlobalSelectedClinicId)
      fetchMyAvailability();
    }
    if (
      props.responseCodeOfAddAvailability === 200 &&
      addAvailabilityInProgress &&
      props.errMsg
    ) {
      handleDiscard();
      props.ClearAgendaStatus();
    } else if (props.errMsg) {
      showToastModal(props.errMsg);
      props.ClearAgendaStatus();
      setReason('');

    }

    if (blockAvailabilityInProgress) {
      setBlockAvailabilityInProgress(false);
      setReason('');

    }

    if (selectedSlot) {
      setSelectedSlot(null);
      setBlockStartTime('');
      setBlockEndTime('');
      setReason('');
      setBlockTimeSlotId(null);
      setSelectedBlockStartDate(formatedDate(selectedDate));
      setSelectedBlockEndDate(formatedDate(selectedDate));
    }
  }, [
    selectedDate,
    props.responseCodeOfAddAvailability,
    props.responseCodeOfBlockAvailabilityByTimeSlotId,
    props.responseCodeOfRestoreSlot,
    props.responseCodeOfRestoreDate,
    props.responseCodeOfDeleteSlot,
    responseCodeOfBlockAvailabilityByDate,
    props.responseCodeOfBlockAvailabilityByTime,
    props.responseCodeOfEditSlot,
    props.GlobalSelectedClinicId
  ]);

  useEffect(() => {
    if (
      props.userData?.clinicResponseList?.length > 0 &&
      !isMyAvailabilityTabActive
    ) {
      fetchMyTeam();
    }
  }, [
    props.userData?.clinicResponseList?.length,
    isMyAvailabilityTabActive,
    props.GlobalSelectedClinicId,
    selectedDateForTeamAvailability,
    clinicForTeam,
  ]);

  useEffect(() => {
    if (
      props.responseCodeOfBlockAvailabilityByTimeSlotId === 200 ||
      responseCodeOfBlockAvailabilityByDate === 200
    ) {
      setBlockAvailabilityInProgress(false);
      setBlockStartTime('');
      setBlockEndTime('');
      setReason('');
      setBlockTimeSlotId(null);
      setSelectedBlockStartDate(formatedDate(selectedDate));
      setSelectedBlockEndDate(formatedDate(selectedDate));
      setSelectedSlot(null);
    }

    if (
      props.responseCodeOfRestoreSlot === 200 ||
      props.responseCodeOfEditSlot === 200 ||
      props.responseCodeOfDeleteSlot === 200 ||
      props.responseCodeOfRestoreDate === 200
    ) {
      setSelectedSlot(null);
      setEditModalOpen(false);
      setRemoveSlotModalVisible(false);
      props.ClearAgendaStatus();
    } else if (props.errMsg) {
      props.ClearAgendaStatus();
    }
  }, [
    props.responseCodeOfBlockAvailabilityByTimeSlotId,
    props.responseCodeOfRestoreSlot,
    props.responseCodeOfEditSlot,
    props.responseCodeOfDeleteSlot,
    props.responseCodeOfRestoreDate,
    props.GlobalSelectedClinicId
  ]);

  useEffect(() => {
    const formatDate = moment(selectedDate).format('DD-MM-YYYY');
    setSelectedBlockStartDate(formatDate);
    setSelectedBlockEndDate(formatDate);

    if (selectedSlot) {
      setBlockTimeSlotId(selectedSlot.timeSlotId);
      setBlockStartTime(selectedSlot.startTime);
      setBlockEndTime(selectedSlot.endTime);
      setReason('');
    }
  }, [selectedSlot, selectedDate]);

  useEffect(() => {
    const matchedClinic = props.userData?.clinicResponseList?.find(
      (c) => c?.id === props?.GlobalSelectedClinicId
    );
    setClinic(matchedClinic || { id: 0, clinicName: t('Self') });
    setClinicForTeam(
      matchedClinic || {
        id: props?.GlobalSelectedClinicId,
        clinicName: props?.GlobalSelectedClinicName
      }
    );
  }, []);
};
