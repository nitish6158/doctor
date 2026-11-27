import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ImageBackground,
  Text,
  ActivityIndicator
} from 'react-native';
import { CustomButton } from '../../../components/button';
import { connect } from 'react-redux';
import moment from 'moment';
import {
  AddAvailabilityAction,
  getAvailabilityAction,
  BlockAvailabilityByTimeAction,
  TeamAvailabilityListAction,
  ClearAgendaStatus,
  EditSlotAction,
  DeleteSlotAction,
  RestoreSlotAction,
  RestoreDateAction,
} from '../../../Redux/actions';
import { WindowWidth as wp } from '../../../assets';
import {
  AvailabilityModal,
  DeleteSlotModal,
  EditSlotModal,
  Loader,
  BlockAvailabilityModal,
  SuccessFailModal,
  BlockSlotModal,
  LocationWarningModal,
  CustomAlertModal,
  QuestionWarningModal,
  OnlineConsultWarningModal,
} from '../../../components/modal';

import { useTranslation } from '../../../components/customhooks';
import { FloatingBackgroundCard } from '../../../components/card';
import { ToggleButton } from '../../../components/button';

import { AgendaStyles } from './AgendaStyles';
import { Images, Colors } from '../../../assets';

import TopBar from './components/TopBar';
import MyAvailability from './components/MyAvailability';
import TeamAvailability from './components/TeamAvailability';
import AddAvailabilitySection from './components/AddAvailabilitySection';
import { useAgendaEffects } from './components/useAgendaEffects';
import {
  formatDateDDMMYYYY,
  add15Minutes,
  updateMarkedDates,
  formatMonthYear,
  generateWeekDates,
} from './components/calendarHelpers';
import { useFocusEffect } from '@react-navigation/native';
import AppWrapper from '../../../components/AppWrapper';
import BlockAvailabilitySection from './components/BlockAvailabilitySection';
import { BlockByRangeAction } from '../../../Redux/actions/AvailabilityAction';
import { useLanguage } from '../../../context/LanguageContext';
import { ExpertiseWarningModal } from '../../../components/modal/ExpertiseWarningModal';
const MyAgenda = props => {
  const t = useTranslation();
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const { appLanguage } = useLanguage();

  const today = new Date().toISOString().split('T')[0];
  const TIME_DURATION = 15;
  // State Management
  const [bookingLimitAutoSlots, setBookingLimitAutoSlots] = useState('');
  const [autoFillStartTime, setAutoFillStartTime] = useState('');
  const [fillSlotTime, setFillSlotTime] = useState('15');
  const [autoFillEndTime, setAutoFillEndTime] = useState('');
  const [autoFillType, setAutoFillType] = useState('offline');
  const [autoFillLocation, setAutoFillLocation] = useState('');
  const [autoFillLocationId, setAutoFillLocationId] = useState('');
  const [showAutoFillCard, setShowAutoFillCard] = useState(false);

  const [isLocationModalVisible, setIsLocationModalVisible] = useState(false);
  const [isExpertiseModalVisible, setIsExpertiseModalVisible] = useState(false);
  const [isOnlineConsultWarningModalVisible, setIsOnlineConsultWarningModalVisible] = useState(false);
  const [headingForOnlineModal, setHeadingForOnlineModal] = useState('');
  const [subHeadingForOnlineModal, setSubHeadingForOnlineModal] = useState('');
  const [isQuestionModalVisible, setIsQuestionModalVisible] = useState(false);
  const [isMyAvailabilityTabActive, setIsMyAvailabilityTabActive] =
    useState(true);
  const [addAvailabilityInProgress, setAddAvailabilityInProgress] =
    useState(false);
  const [blockAvailabilityInProgress, setBlockAvailabilityInProgress] =
    useState(false);

  const [selectedDate, setSelectedDate] = useState(today);
  const [addAvailabilitySelectedDate, setAddAvailabilitySelectedDate] =
    useState(today);
  const [selectedDateForTeamAvailability, setSelectedDateForTeamAvailability] =
    useState(today);
  const [calendarKey, setCalendarKey] = useState(0);

  const [isRepeat, setIsRepeat] = useState(1);
  const [selectedDates, setSelectedDates] = useState([today]);
  const [markedDates, setMarkedDates] = useState({
    [today]: { selected: true, selectedColor: Colors.blue },
  });

  const [selectedExpertise, setSelectedExpertise] = useState([]);
  const [selectedExpertiseColor, setSelectedExpertiseColor] = useState('');
  const [selectedExpertiseForList, setSelectedExpertiseForList] = useState(
    props?.getExpertiseData?.[0]?.expertiseName || '',
  );

  const [weekInitialized, setWeekInitialized] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedSlot, setSelectedSlot] = useState(null);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [removeSlotModalVisible, setRemoveSlotModalVisible] = useState(false);
  const [blockSlotModalVisible, setBlockSlotModalVisible] = useState(false);
  const [blockByTimeActive, setBlockByTimeActive] = useState(true);
  const [selectedStep, setSelectedStep] = useState(t('BlockByTime'));

  const [selectedWeekDays, setSelectedWeekDays] = useState([]);
  const [blockDate, setBlockDate] = useState(today);
  const [blockRecurringWithTime, setBlockRecurringWithTime] = useState(false);
  const [blockStartDate, setBlockStartDate] = useState('');
  const [blockEndDate, setBlockEndDate] = useState('');
  const [blockStartTime, setBlockStartTime] = useState('');
  const [blockEndTime, setBlockEndTime] = useState('');
  const [reasonForDate, setReasonForDate] = useState('');
  const [reasonForTime, setReasonForTime] = useState('');
  const [blockTimeSlotId, setBlockTimeSlotId] = useState(null);
  const [isBlockByDate, setIsBlockByDate] = useState(true);
  const [reason, setReason] = useState('');

  const formattedToday = formatDateDDMMYYYY(today);
  const [selectedBlockStartDate, setSelectedBlockStartDate] =
    useState(formattedToday);
  const [selectedBlockEndDate, setSelectedBlockEndDate] =
    useState(formattedToday);

  const [slots, setSlots] = useState([
    {
      fromTime: '',
      toTime: '',
      type: 'offline',
      location: '',
      locationId: 0,
      bookingLimit: 1,
    },
  ]);

  const [clinic, setClinic] = useState({
    id: props.GlobalSelectedClinicId || 0,
    clinicName: props.GlobalSelectedClinicName || '',
  });
  const [clinicForTeam, setClinicForTeam] = useState({
    id: props.GlobalSelectedClinicId || 0,
    clinicName: props.GlobalSelectedClinicName || '',
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [alertModalVisible, setAlertModalVisible] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const [isPrevMonthDisabled, setIsPrevMonthDisabled] = useState(false);

  // location: autoFillType === 'offline' ? autoFillLocation : '',
  // locationId: autoFillType === 'offline' ? autoFillLocationId : 0,

  // Handlers
  const handleMonthChange = month => {
    const today = new Date();
    const selectedMonth = new Date(month.year, month.month - 1);

    const isBeforeCurrentMonth =
      selectedMonth.getFullYear() < today.getFullYear() ||
      (selectedMonth.getFullYear() === today.getFullYear() &&
        selectedMonth.getMonth() < today.getMonth());

    setIsPrevMonthDisabled(isBeforeCurrentMonth);
  };

  const handleAddAvailability = async () => {
    if (props?.getExpertiseData && props?.getExpertiseData?.length > 0) {
      if ((!selectedExpertise || selectedExpertise.length == 0)) {
        return showToastModal(t('PleaseSelectExpertise'));
      }
    }
    console.log(slots);
    const now = moment();
    const dateArray = selectedDates.map(date => formatDateDDMMYYYY(date));

    const timeSlots = [];
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const slotTypeUpper = slot.type?.toUpperCase?.() || 'ONLINE';
      if (!slot.fromTime || !slot.toTime) {
        return showToastModal(t('CompleteTimeSlotsFirst'));
      }
      if (slotTypeUpper === 'OFFLINE' && !slot.location && props.GlobalSelectedClinicId==0) {
        return showToastModal(t('PleaseSelectLocationForOffline'));
      }
      let bookingLimit = 1;
      if (slotTypeUpper === 'OFFLINE') {
        if (!slot.bookingLimit || !/^\d+$/.test(slot.bookingLimit)) {
          return showToastModal(t('PleaseEnterValidBookingLimit'));
        }
        const limitNum = parseInt(slot.bookingLimit, 10);
        if (limitNum < 1 || limitNum > 20) {
          return showToastModal(t('BookingLimitMustBeBetween1And99'));
        }
        bookingLimit = limitNum;
      }

      timeSlots.push({
        fromTime: slot.fromTime,
        toTime: slot.toTime,
        type: slotTypeUpper,
        location: slotTypeUpper === 'OFFLINE' && props.GlobalSelectedClinicId  ? props.globalClinic?.address : slotTypeUpper === 'OFFLINE' && props.GlobalSelectedClinicId ==0 ? slot.location : '',
        locationId: slotTypeUpper === 'OFFLINE' ? slot.locationId : 0,
        bookingLimit,
      });
    }

    if (!timeSlots.length) {
      return showToastModal(t('AddTimeSlotsFirst'));
    }

    for (let date of selectedDates) {
      for (let slot of timeSlots) {
        const fromDateTime = moment(
          `${date} ${slot.fromTime}`,
          'YYYY-MM-DD HH:mm',
        );
        const toDateTime = moment(`${date} ${slot.toTime}`, 'YYYY-MM-DD HH:mm');

        if (fromDateTime.isBefore(now) || toDateTime.isBefore(now)) {
          return showToastModal(
            `${t('CannotSelectPastTime')}: ${moment(date).format(
              'DD-MM-YYYY',
            )} ${slot.fromTime}`,
          );
        }
      }
    }

    const formattedExpertise = selectedExpertise.map(item => ({
      color: item.color || '#000000', // default color if not present
      expertiseName: item.expertiseName || item, // handle case if it's just a string
    }));

    const req = {
      clinicId: props.GlobalSelectedClinicId,
      doctorId: props.userId,
      repeatForWeek: isRepeat === 3 ? 1 : 0,
      dateArray,
      timeSlots,
      createdByClinic: clinic.id !== 0 ? 1 : 0,
      // expertise: selectedExpertise,
      expertiseName: formattedExpertise, // ✅ now matches backend payload
      color: selectedExpertiseColor,
      appLanguage: appLanguage?.toLowerCase(),
    };

    // console.log(req,'reqqqqqqqqqqqqqqqqqqqqqqqqqqqq')
    await props.AddAvailabilityAction(req);
  };

  const handleDiscard = () => {
    setAddAvailabilityInProgress(false);
    setIsRepeat(1);
    setSlots([
      { fromTime: '', toTime: '', type: 'offline', location: '', locationId: 0 },
    ]);
    setReason('');
    if (selectedExpertise?.length) {
      setSelectedExpertiseForList(selectedExpertise[0]?.expertiseName)
    }
    setSelectedExpertise([]);
    scrollToTop()
  };

  const handleCloseBlockSection = () => {
    setSelectedWeekDays([]);
    setBlockDate(new Date());
    setBlockStartDate('');
    setBlockEndDate('');
    setBlockByTimeActive(true);
    setSelectedStep(t('BlockByTime'));
    setReason('');
    setReasonForDate('');
    setReasonForTime('');
    setBlockStartTime('');
    setBlockEndTime('');
    setBlockAvailabilityInProgress(false);
    setSelectedSlot(null);
    setBlockRecurringWithTime(false)
    scrollToTop();
  };

  const showToastModal = msg => {
    setModalMessage(msg);
    setModalVisible(true);
  };

  const fetchMyAvailability = async () => {
    const date = formatDateDDMMYYYY(selectedDate);
    let languageType =
      appLanguage?.toUpperCase() == 'FN'
        ? 'FR'
        : appLanguage?.toUpperCase();
    await props.getAvailabilityAction({
      doctorId: props.userId,
      clinicId: props.GlobalSelectedClinicId,
      date,
      languageType: appLanguage?.toLowerCase(),
      expertise: selectedExpertiseForList,
    });
  };

  const fetchMyTeam = async () => {
    const date = formatDateDDMMYYYY(selectedDateForTeamAvailability);
    await props.TeamAvailabilityListAction({
      doctorId: props.userId,
      clinicId: clinicForTeam.id,
      date,
      appLanguage: appLanguage?.toLowerCase(),
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMyAvailability();
    if (props.userData?.clinicResponseList?.length > 0) {
      await fetchMyTeam();
    }
    setRefreshing(false);
  };
  const scrollToTop = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ y: 0, animated: false });
    }
  };

  const BlockDateToServer = async req => {
    await props.BlockByRangeAction(req);
  };

  // Effects
  useFocusEffect(
    useCallback(() => {
      setIsMyAvailabilityTabActive(true);
      setAddAvailabilityInProgress(false);
      setBlockAvailabilityInProgress(false);
      setSelectedDate(today);
      setCalendarKey(prev => prev + 1);
      setAddAvailabilitySelectedDate(today);
      setSelectedDateForTeamAvailability(today);

      setIsRepeat(1);
      setSelectedDates([today]);
      setMarkedDates({ [today]: { selected: true, selectedColor: Colors.blue } });

      setWeekInitialized(false);
      setSelectedSlot(null);
      setEditModalOpen(false);
      setRemoveSlotModalVisible(false);
      setBlockSlotModalVisible(false);

      setBlockStartTime('');
      setBlockEndTime('');
      setReason('');
      setBlockTimeSlotId(null);
      setIsBlockByDate(true);

      setSelectedBlockStartDate(formatDateDDMMYYYY(today));
      setSelectedBlockEndDate(formatDateDDMMYYYY(today));
      setSlots([
        { fromTime: '', toTime: '', type: 'offline', location: '', locationId: 0 },
      ]);

      setModalVisible(false);
      setModalMessage('');
      setClinic({
        id: props.GlobalSelectedClinicId || 0,
        clinicName: props.GlobalSelectedClinicName || '',
      });
      setClinicForTeam({
        id: props.GlobalSelectedClinicId || 0,
        clinicName: props.GlobalSelectedClinicName || '',
      });

      return () => {
        // (optional) Cleanup if needed
      };
    }, [props.GlobalSelectedClinicId, props.GlobalSelectedClinicName]),
  );

  useAgendaEffects({
    locationArr: props.userData?.locationResponseList || [],
    setIsLocationModalVisible,
    setIsExpertiseModalVisible,
    isRepeat,
    addAvailabilitySelectedDate,
    setSelectedDates,
    setMarkedDates,
    setWeekInitialized,
    weekInitialized,
    isMyAvailabilityTabActive,
    fetchMyAvailability,
    selectedExpertiseForList,
    addAvailabilityInProgress,
    blockAvailabilityInProgress,
    props,
    handleDiscard,
    handleCloseBlockSection,
    showToastModal,
    setBlockAvailabilityInProgress,
    selectedSlot,
    setSelectedSlot,
    setBlockStartTime,
    setBlockEndTime,
    setReason,
    setBlockTimeSlotId,
    selectedDate,
    formatedDate: formatDateDDMMYYYY,
    setSelectedBlockStartDate,
    setSelectedBlockEndDate,
    setClinic,
    clinicForTeam,
    setClinicForTeam,
    t,
    fetchMyTeam,
    setEditModalOpen,
    setRemoveSlotModalVisible,
    setBlockSlotModalVisible,
    selectedDateForTeamAvailability,

    errMsg: props.errMsg,
  });

  useEffect(() => {
    const questionList = props?.userData?.doctorPreAppointment?.questionList;

    if (!(questionList) && !(questionList?.length > 0) && props.userData) {
      setIsQuestionModalVisible(true);
    }

  }, [props?.userData?.doctorPreAppointment]);
  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AgendaStyles.background}
        resizeMode="cover">
        <TopBar
          onBack={() => {
            if (blockAvailabilityInProgress || addAvailabilityInProgress) {
              scrollToTop();
              setAddAvailabilityInProgress(false);
              handleCloseBlockSection()
            } else {
              props.navigation.goBack();
            }
          }}
          onDiscard={() => {
            scrollToTop();
            handleDiscard();
          }}
          showBack={!addAvailabilityInProgress}
        />

        <View style={AgendaStyles.bottomView}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={AgendaStyles.keyBoardcontainer}>
            <ScrollView
              ref={scrollRef}
              style={AgendaStyles.scrollveiwContainer}
              contentContainerStyle={{ flexGrow: 1, paddingBottom: '50%' }}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }>
              {props.userData?.clinicResponseList?.length > 0 &&
                !addAvailabilityInProgress &&
                props.GlobalSelectedClinicId !== 0 &&
                !blockAvailabilityInProgress && (
                  <View style={AgendaStyles.componentContainer}>
                    <ToggleButton
                      isActive={isMyAvailabilityTabActive}
                      onToggle={setIsMyAvailabilityTabActive}
                      leftText={t('MyAvailability')}
                      rightText={t('TeamAvailability')}
                      width="95%"
                    />
                  </View>
                )}

              {addAvailabilityInProgress && (
                <View>
                  <Text style={AgendaStyles.availabilityStyle}>
                    {t('AddAvailability')}
                  </Text>
                </View>
              )}

              {!blockAvailabilityInProgress &&
                (isMyAvailabilityTabActive ? (
                  addAvailabilityInProgress ? (
                    <AddAvailabilitySection
                      calendarKey={calendarKey}
                      appLanguage={appLanguage}
                      locationArr={props.userData?.locationResponseList || []}
                      setIsLocationModalVisible={setIsLocationModalVisible}
                      setIsExpertiseModalVisible={setIsExpertiseModalVisible}
                      isOnlineConsultWarningModalVisible={isOnlineConsultWarningModalVisible}
                      setIsOnlineConsultWarningModalVisible={setIsOnlineConsultWarningModalVisible}
                      headingForOnlineModal={headingForOnlineModal}
                      setHeadingForOnlineModal={setHeadingForOnlineModal}
                      subHeadingForOnlineModal={subHeadingForOnlineModal}
                      setSubHeadingForOnlineModal={setSubHeadingForOnlineModal}
                      GlobalSelectedClinicId={props.GlobalSelectedClinicId}
                      GlobalClinic={props.GlobalClinic}
                      addAvailabilitySelectedDate={addAvailabilitySelectedDate}
                      markedDates={markedDates}
                      isRepeat={isRepeat}
                      onRepeatChange={value => {
                        setIsRepeat(value);
                        if (value === 3) {
                          setShowAutoFillCard(false);
                          const weekDates = generateWeekDates(
                            addAvailabilitySelectedDate,
                          );
                          setSelectedDates(weekDates);
                          setMarkedDates(updateMarkedDates(weekDates));
                        } else if (value === 1) {
                          setShowAutoFillCard(false);
                          setSelectedDates([addAvailabilitySelectedDate]);
                          setMarkedDates(
                            updateMarkedDates([addAvailabilitySelectedDate]),
                          );
                        } else if (value === 4) {
                          setShowAutoFillCard(true);
                        } else if (value == 1) {
                          setShowAutoFillCard(false);
                        }
                      }}
                      handleAddAvailabilityDaySelect={day => {
                        const dateStr = day.dateString;
                        setAddAvailabilitySelectedDate(dateStr);
                        if (isRepeat === 1) {
                          setSelectedDates([dateStr]);
                          setMarkedDates(updateMarkedDates([dateStr]));
                        } else if (isRepeat === 3) {
                          const week = generateWeekDates(dateStr);
                          setSelectedDates(week);
                          setMarkedDates(updateMarkedDates(week));
                        } else {
                          setSelectedDates(prev => {
                            const updated = prev.includes(dateStr)
                              ? prev.filter(d => d !== dateStr)
                              : [...prev, dateStr];
                            setMarkedDates(updateMarkedDates(updated));
                            return updated;
                          });
                        }
                      }}
                      getExpertiseData={props.getExpertiseData}
                      handleMonthChange={handleMonthChange}
                      isPrevMonthDisabled={isPrevMonthDisabled}
                      calenderTheme={{ arrowColor: Colors.blue }}
                      clinicName={props.GlobalSelectedClinicName}
                      slots={slots}
                      setSlots={setSlots}
                      updateSlot={(index, key, value) => {
                        const updated = [...slots];
                        if (key === 'location') {
                          updated[index]['location'] = value?.address;
                          updated[index]['locationId'] = value?.id;
                        } else {
                          updated[index][key] = value;
                        }
                        setSlots(updated);
                      }}
                      add15Minutes={add15Minutes}
                      handleAddAvailability={handleAddAvailability}
                      permissions={props.permissions}
                      userData={props.userData}
                      bookingLimitAutoSlots={bookingLimitAutoSlots}
                      setBookingLimitAutoSlots={setBookingLimitAutoSlots}
                      autoFillStartTime={autoFillStartTime}
                      setAutoFillStartTime={setAutoFillStartTime}
                      inputRef={inputRef}
                      fillSlotTime={fillSlotTime}
                      setFillSlotTime={setFillSlotTime}
                      autoFillEndTime={autoFillEndTime}
                      setAutoFillEndTime={setAutoFillEndTime}
                      autoFillType={autoFillType}
                      setAutoFillType={setAutoFillType}
                      autoFillLocation={autoFillLocation}
                      setAutoFillLocation={setAutoFillLocation}
                      autoFillLocationId={autoFillLocationId}
                      setAutoFillLocationId={setAutoFillLocationId}
                      showAutoFillCard={showAutoFillCard}
                      setShowAutoFillCard={setShowAutoFillCard}
                      selectedExpertise={selectedExpertise}
                      setSelectedExpertise={setSelectedExpertise}
                      selectedExpertiseColor={selectedExpertiseColor}
                      setSelectedExpertiseColor={setSelectedExpertiseColor}
                      makeAutoCreateSlots={() => {
                        if (!fillSlotTime || fillSlotTime == '') {
                          return showToastModal(t('EnterDuration'));
                        }

                        const duration = parseInt(fillSlotTime, 10);
                        if (!duration || duration <= 0 || duration > 180) {
                          return showToastModal(t('PleaseEnterValidDuration'));
                        }

                        if (!autoFillStartTime || !autoFillEndTime) {
                          return showToastModal(
                            t('PleaseSelectStartAndEndTime'),
                          );
                        }

                        let bookingLimitValue = 1;
                        if (autoFillType === 'offline') {
                          if (
                            !bookingLimitAutoSlots ||
                            !/^\d+$/.test(bookingLimitAutoSlots)
                          ) {
                            return showToastModal(
                              t('PleaseEnterValidBookingLimit'),
                            );
                          }
                          bookingLimitValue = parseInt(
                            bookingLimitAutoSlots,
                            10,
                          );
                          if (bookingLimitValue < 1 || bookingLimitValue > 20) {
                            return showToastModal(
                              t('BookingLimitMustBeBetween1And99'),
                            );
                          }
                        }

                        const start = moment(autoFillStartTime, 'HH:mm');
                        const end = moment(autoFillEndTime, 'HH:mm');
                        if (!start.isBefore(end)) {
                          return showToastModal(
                            t('StartTimeMustBeBeforeEndTime'),
                          );
                        }
                        const generatedSlots = [];
                        let current = start.clone();
                        while (current.isBefore(end)) {
                          const fromTime = current.format('HH:mm');
                          const toTime = current
                            .clone()
                            .add(duration, 'minutes');
                          if (toTime.isAfter(end)) break;
                          generatedSlots.push({
                            fromTime,
                            toTime: toTime.format('HH:mm'),
                            type: autoFillType,
                            location:
                              autoFillType === 'offline' && props.GlobalSelectedClinicId
                                ? props.GlobalClinic?.address
                                : autoFillType === 'offline' && props.GlobalSelectedClinicId == 0
                                  ? autoFillLocation
                                  : '',
                            locationId:
                              autoFillType === 'offline'
                                ? autoFillLocationId
                                : 0,
                            bookingLimit: bookingLimitValue,
                          });
                          current = toTime;
                        }
                        if (generatedSlots.length === 0) {
                          return showToastModal(t('InvalidTimeRange'));
                        }
                        setSlots(generatedSlots);
                        showToastModal(t('SlotsCreatedSuccessfully'));
                        setShowAutoFillCard(false);
                      }}
                    />
                  ) : (
                    <MyAvailability
                      loading={props.loading}
                      calendarKey={calendarKey}
                      selectedDate={selectedDate}
                      appLanguage={appLanguage}
                      permissions={props.permissions}
                      userId={props.userId}
                      onDaySelect={day => {
                        setSelectedDate(day.dateString);
                        setSelectedBlockStartDate(
                          formatDateDDMMYYYY(day.dateString),
                        );
                        setSelectedBlockEndDate(
                          formatDateDDMMYYYY(day.dateString),
                        );
                        setBlockStartTime('');
                        setBlockEndTime('');
                        setReason('');
                        setBlockTimeSlotId(null);
                        setSelectedSlot(null);
                        setAddAvailabilitySelectedDate(day.dateString);
                      }}
                      isPrevMonthDisabled={isPrevMonthDisabled}
                      handleMonthChange={handleMonthChange}
                      calenderTheme={{ arrowColor: Colors.blue }}
                      myAvailabilityData={props.myAvailabilityData}
                      onPressRestoreByDate={async obj => {
                        await props.RestoreDateAction(obj);
                        // console.log(obj)
                      }}
                      onDeletePress={slot => {
                        setSelectedSlot(slot);
                        setRemoveSlotModalVisible(true);
                      }}
                      onBlockPress={slot => {
                        setSelectedSlot(slot);
                        setBlockSlotModalVisible(true);
                        // console.log(slot)
                      }}
                      onEditPress={slot => {
                        setSelectedSlot(slot);
                        setEditModalOpen(true);
                      }}
                      onRestorePress={async data => {
                        await props.RestoreSlotAction(data.timeSlotId);
                      }}
                      selectedSlot={selectedSlot}
                      setSelectedSlot={setSelectedSlot}
                      onPressAddAvailability={() => {
                        setAddAvailabilityInProgress(true);
                      }}
                      onPressBlockAvailability={() =>
                        setBlockAvailabilityInProgress(true)
                      }
                      selectedExpertiseForList={selectedExpertiseForList}
                      setSelectedExpertiseForList={setSelectedExpertiseForList}
                      getExpertiseData={props.getExpertiseData}
                    />
                  )
                ) : (
                  <TeamAvailability
                    calendarKey={calendarKey}
                    appLanguage={appLanguage}
                    clinicForTeam={clinicForTeam}
                    onClinicChange={setClinicForTeam}
                    clinicOptions={props.userData?.clinicResponseList || []}
                    selectedDate={selectedDateForTeamAvailability}
                    onDaySelect={day =>
                      setSelectedDateForTeamAvailability(day.dateString)
                    }
                    isPrevMonthDisabled={isPrevMonthDisabled}
                    handleMonthChange={handleMonthChange}
                    calenderTheme={{ arrowColor: Colors.blue }}
                    teamAvailabilityList={props.teamAvailabilityListData}
                  />
                ))}
              {blockAvailabilityInProgress && (
                <BlockAvailabilitySection
                  selectedWeekDays={selectedWeekDays}
                  setSelectedWeekDays={setSelectedWeekDays}
                  blockDate={blockDate}
                  setBlockDate={setBlockDate}
                  blockStartDate={blockStartDate}
                  setBlockStartDate={setBlockStartDate}
                  blockEndDate={blockEndDate}
                  setBlockEndDate={setBlockEndDate}
                  blockByTimeActive={blockByTimeActive}
                  setBlockByTimeActive={setBlockByTimeActive}
                  selectedStep={selectedStep}
                  setSelectedStep={setSelectedStep}
                  reason={reason}
                  reasonForDate={reasonForDate}
                  setReasonForDate={setReasonForDate}
                  reasonForTime={reasonForTime}
                  setReasonForTime={setReasonForTime}
                  setReason={setReason}
                  doctorId={props.userId}
                  GlobalSelectedClinicId={props.GlobalSelectedClinicId}
                  calendarKey={calendarKey}
                  appLanguage={appLanguage}
                  markedDates={markedDates}
                  handleBlockAvailabilityDaySelect={day => {
                    const dateStr = day.dateString;
                    setBlockDate(dateStr);
                  }}
                  handleMonthChange={handleMonthChange}
                  isPrevMonthDisabled={isPrevMonthDisabled}
                  calenderTheme={{ arrowColor: Colors.blue }}
                  blockStartTime={blockStartTime}
                  setBlockStartTime={setBlockStartTime}
                  blockEndTime={blockEndTime}
                  setBlockEndTime={setBlockEndTime}
                  BlockDateToServer={BlockDateToServer}
                  blockRecurringWithTime={blockRecurringWithTime}
                  setBlockRecurringWithTime={setBlockRecurringWithTime}
                />
              )}
            </ScrollView>

            {isMyAvailabilityTabActive &&
              !addAvailabilityInProgress &&
              !blockAvailabilityInProgress && (
                <>
                  {props.myAvailabilityData?.onlineSlots?.length > 0 ||
                    props.myAvailabilityData?.offlineSlots?.length > 0 ? (
                    <View style={AgendaStyles.availabilityButton5}>
                      <CustomButton
                        title={t('BlockAvailability')}
                        textStyle={[
                          AgendaStyles.buttonText,
                          { color: Colors.blue },
                        ]}
                        width="48%"
                        // onPress={() => setBlockAvailabilityInProgress(true)}
                        onPress={() => {
                          if (props?.userData?.doctorStaff) {
                            if (
                              props.permissions?.['agenda']?.deleteAction ===
                              true
                            ) {
                              scrollToTop();
                              setBlockAvailabilityInProgress(true);
                            } else {
                              setAlertModalVisible(true);
                              return;
                            }
                          } else {
                            scrollToTop();
                            setBlockAvailabilityInProgress(true);
                          }
                        }}
                        backgroundColor={Colors.lightblue6}
                        // paddingVertical='0%'
                        height={(wp * 13) / 100}
                      />
                      <CustomButton
                        title={t('AddAvailability')}
                        width="48%"
                        textStyle={AgendaStyles.buttonText}
                        onPress={() => {
                          scrollToTop();
                          if (props?.userData?.doctorStaff) {
                            if (
                              props.permissions?.['agenda']?.addAction === true
                            ) {
                              setSelectedExpertise([]);
                              setSelectedExpertiseColor('');
                              setAddAvailabilityInProgress(true);
                            } else {
                              setAlertModalVisible(true);
                              return;
                            }
                          } else {
                            setSelectedExpertise([]); // reset for non-staff too
                            setSelectedExpertiseColor('');
                            setAddAvailabilityInProgress(true);
                          }
                        }}
                        // paddingVertical='0%'
                        height={(wp * 13) / 100}
                      />
                    </View>
                  ) : (
                    <View style={AgendaStyles.availabilityButton5}>
                      {props.myAvailabilityData?.isBlockedByDay ? (
                        <></>
                      ) : (
                        <CustomButton
                          title={t('AddAvailability')}
                          width="100%"
                          textStyle={{
                            fontFamily: 'Fonts.Medium',
                            fontSize: 16,
                            color: Colors.white,
                          }}
                          onPress={() => {
                            if (props?.userData?.doctorStaff) {
                              if (
                                props.permissions?.['agenda']?.addAction ===
                                true
                              ) {
                                setAddAvailabilityInProgress(true);
                              } else {
                                setAlertModalVisible(true);
                                return;
                              }
                            } else {
                              setAddAvailabilityInProgress(true);
                            }
                          }}
                          // paddingVertical='0%'
                          height={(wp * 13) / 100}
                        />
                      )}
                    </View>
                  )}
                </>
              )}
          </KeyboardAvoidingView>
        </View>

        <DeleteSlotModal
          isModalOpen={removeSlotModalVisible}
          onClose={() => {
            setRemoveSlotModalVisible(false);
            setSelectedSlot(null);
          }}
          onConfirmDelete={async slot => {
            await props.DeleteSlotAction({
              ...slot,
              doctorId: props.userId,
              clinicId: props.GlobalSelectedClinicId,
            });
            setRemoveSlotModalVisible(false);
          }}
          selectedSlot={selectedSlot}
        />

        <LocationWarningModal
          isModalOpen={isLocationModalVisible}
          onClose={() => {
            setIsLocationModalVisible(false);
          }}
          onConfirm={() => {
            props?.navigation?.navigate('LocationScreen');
            setIsLocationModalVisible(false);
          }}
        />
        <ExpertiseWarningModal
          isModalOpen={isExpertiseModalVisible}
          onClose={() => {
            setIsExpertiseModalVisible(false);
          }}
          onConfirm={() => {
            props?.navigation?.navigate('LocationScreen');
            setIsExpertiseModalVisible(false);
          }}
        />
        <OnlineConsultWarningModal
          userData={props?.userData}
          heading={headingForOnlineModal}
          subheading={subHeadingForOnlineModal}
          isModalOpen={isOnlineConsultWarningModalVisible}
          onClose={() => {
            setIsOnlineConsultWarningModalVisible(false);
          }}
          onConfirm={() => {
            props?.navigation?.navigate('OnlineAccess');
            setIsOnlineConsultWarningModalVisible(false);
          }}
        />
        <QuestionWarningModal
          isModalOpen={isQuestionModalVisible}
          // isModalOpen={true}
          onClose={() => {
            setIsQuestionModalVisible(false);
          }}
          onConfirm={() => {
            props?.navigation?.navigate('MyquestionsScreen');
            setIsQuestionModalVisible(false);
          }}
        />

        <EditSlotModal
          visible={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setSelectedSlot(null);
          }}
          selectedSlot={selectedSlot}
          onPressUpdateSlot={async slot => {
            await props.EditSlotAction({
              ...slot,
              doctorId: props.userId,
              clinicId: props.GlobalSelectedClinicId,
            });
          }}
        />

        <SuccessFailModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          massage={modalMessage}
        />

        <CustomAlertModal
          visible={alertModalVisible}
          onClose={() => setAlertModalVisible(false)}
          heading={t('AccessDenied')}
          subheading={t('NoPermissionForThisAction')}
        />

        {/* <Loader visible={props.loading} /> */}

        {props.loading && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: Colors.shadow,
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}>
            <ActivityIndicator size="large" color={Colors.white} />
          </View>
        )}
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => ({
  userId: state.authReducer.userId,
  myAvailabilityData: state.availabilityReducer.myAvailabilityData,
  errMsg: state.availabilityReducer.errMsg,
  loading: state.availabilityReducer.loading,
  responseCodeOfAddAvailability:
    state.availabilityReducer.responseCodeOfAddAvailability,
  responseCodeOfEditSlot: state.availabilityReducer.responseCodeOfEditSlot,
  responseCodeOfDeleteSlot: state.availabilityReducer.responseCodeOfDeleteSlot,
  responseCodeOfRestoreSlot:
    state.availabilityReducer.responseCodeOfRestoreSlot,
  responseCodeOfRestoreDate:
    state.availabilityReducer.responseCodeOfRestoreDate,
  teamAvailabilityListData: state.availabilityReducer.teamAvailabilityListData,
  userData: state.authReducer.userData,
  GlobalSelectedClinicId: state.authReducer.selectedClinicId,
  GlobalSelectedClinicName: state.authReducer.selectedClinicName,
  GlobalClinic: state.authReducer.globalClinic,
  getExpertiseData:
    state.expertiseReducer.getExpertiseData?.expertiseName || [],
  permissions: state.authReducer.permissions,

  responseCodeOfBlockByRange:
    state.availabilityReducer.responseCodeOfBlockByRange,
});

const mapDispatchToProps = {
  AddAvailabilityAction,
  getAvailabilityAction,
  BlockAvailabilityByTimeAction,
  TeamAvailabilityListAction,
  ClearAgendaStatus,
  EditSlotAction,
  DeleteSlotAction,
  RestoreSlotAction,
  RestoreDateAction,
  BlockByRangeAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(MyAgenda);
