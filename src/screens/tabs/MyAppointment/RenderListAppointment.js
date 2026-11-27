import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Linking,
} from 'react-native';
import {
  Colors,
  Fonts,
  Images,
  WindowWidth as wp,
  ResponsiveFont,
} from '../../../assets';
import moment from 'moment';
import { FILE_BASE_URL } from '../../../Redux/config';
import {
  verticalScale,
  radiusScale,
  verticalMarginScale,
  horizontalScale,
  horizontalMarginScale,
  fontScale,
} from '../../../utility/DimensionConstant';
import { useTranslation } from '../../../components/customhooks';
import { isWithinConsultationWindow } from '../../../utility/timezoneUtils';
export const RenderListAppointment = ({
  item,
  expertiseList = [],
  onChangePatientStatus,
  onStartConsultation,
  onCancelAppointment,
  selectedStatus,
  setData,
  setmediamodal
}) => {
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [timeTick, setTimeTick] = useState(Date.now());

  const t = useTranslation();
  const canStartConsultation = isWithinConsultationWindow({
    appointmentDate: item?.appointmentDate,
    startTime: item?.appointmentStartingTime,
    endTime: item?.appointmentEndingTime,
  });

  const matchedExpertise = expertiseList.find(
    exp => exp.name?.toLowerCase() === item?.expertise?.toLowerCase(),
  );

  const borderColor = item?.color || matchedExpertise?.color || Colors.blue;

  const [localStatus, setLocalStatus] = useState(item?.patientStatus);
  const [imageLoading, setImageLoading] = useState(true);

  const openInBrowser = async fileUrl => {
    const supported = await Linking.canOpenURL(FILE_BASE_URL + fileUrl);

    // if (supported) {
    await Linking.openURL(FILE_BASE_URL + fileUrl);
    // } else {
    //   Alert.alert("Error", "Can't open this file in browser");
    // }
  };

  useEffect(() => {
    setLocalStatus(item?.patientStatus);
  }, [item?.patientStatus]);
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeTick(Date.now()); // force re-render
    }, 60 * 1000); // every 1 minute

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.markCont}>
        <View style={styles.slotDetailCont}>
          <View style={styles.slotDetailCont2}>
            <Text style={styles.startTimeCont}>
              {item?.appointmentStartingTime}
            </Text>
            <Image
              source={Images.back_Icon}
              style={[
                styles.icon,
                { tintColor: Colors.blue, alignSelf: 'center' },
                { transform: [{ rotate: '270deg' }] },
              ]}
              resizeMode="contain"
            />
            <Text style={styles.startTimeCont}>
              {item?.appointmentEndingTime}
            </Text>
          </View>
        </View>
        <View style={[styles.colorIndicatorCont, { borderColor, backgroundColor: borderColor }]} />
      </View>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setDetailModalVisible(true)}
        style={[styles.detailCont]}>
        {item.appointmentType === 'Offline' && (
          <View style={styles.statusContView}>
            <View
              style={[
                styles.statusButton45,
                {
                  backgroundColor:
                    item.patientStatus === 1
                      ? '#22C55E' // Arrived
                      : item.patientStatus === 2
                        ? '#6B7280' // Left
                        : item.patientStatus === 3
                          ? '#3B82F6' // Inside
                          : item.patientStatus === 4
                            ? '#F59E0B' // Waiting
                            : '#9CA3AF', // Default (Gray for unknown)
                },
              ]}>
              <Text style={styles.statusButtonText45}>
                {item.patientStatus === 1
                  ? 'Patient Arrived'
                  : item.patientStatus === 2
                    ? 'Patient Left'
                    : item.patientStatus === 3
                      ? 'Inside Consultation'
                      : item.patientStatus === 4
                        ? 'Waiting'
                        : 'Patient is not arrived'}
              </Text>
            </View>

            {/* <View
              style={[
                styles.statusButton45,
                {
                  backgroundColor:
                    item.appointmentType === 1
                      ? '#22C55E'
                      : item.patientStatus === 2
                      ? '#6B7280'
                      : item.patientStatus === 3
                      ? '#3B82F6'
                      : '#F59E0B',
                },
              ]}>
              <Text style={styles.statusButtonText45}>
                {item.appointmentType === 1
                  ? 'Patient Arrived'
                  : item.patientStatus === 2
                  ? 'Patient Left'
                  : item.patientStatus === 3
                  ? 'Inside Consultation'
                  : 'Waiting'}
              </Text>
            </View> */}
          </View>
        )}
        <View style={[styles.detailContView, { borderColor }]}>
          <View style={styles.detailHolder}>
            <View style={{ marginLeft: '2%' }}>
              <Text>{item.patientResponse?.fullName}</Text>
            </View>
            {item.appointmentType == 'Offline' && (
              <View style={styles.addressCont}>
                <Image
                  source={Images.locatiion123}
                  style={styles.icon}
                  resizeMode="contain"
                />
                <Text>{item.doctorResponse?.address}</Text>
              </View>
            )}
            <View style={styles.modeCont}>
              <Text style={styles.modeText}>{item.appointmentMode}</Text>
            </View>
            <Text style={styles.expertiseNameText}>
              {item.expertise?.toString()}
            </Text>
            {/* <Text
              style={[
                styles.expertiseNameText,
                {color: matchedExpertise?.color || Colors.black}, // apply expertise color
              ]}>
              {matchedExpertise?.name || item.expertise}
            </Text> */}
          </View>

          <TouchableOpacity
            onPress={() => setDetailModalVisible(true)}
            style={styles.buttonHolder}>
            <Image
              source={Images.arrowRightGray}
              style={[styles.icon, { tintColor: borderColor }]}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>

      <Modal
        visible={detailModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDetailModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Close button */}
            <TouchableOpacity
              style={styles.closeCircle}
              onPress={() => setDetailModalVisible(false)}>
              <Image
                source={Images.icon_cross}
                style={{ width: (wp * 5) / 100, height: (wp * 5) / 100 }}
                resizeMode="contain"
              />
            </TouchableOpacity>

            {/* Card */}
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Appointment Detail</Text>

              {/* Patient info row */}
              <View style={styles.patientRow}>
                <View style={{ position: 'relative' }}>
                  <Image
                    source={
                      item?.patientResponse?.image
                        ? { uri: FILE_BASE_URL + item?.patientResponse?.image }
                        : item?.patientResponse?.gender === 'male'
                          ? Images.patientMale
                          : Images.patientFeMale
                    }
                    style={styles.patientImage}
                    onLoadEnd={() => setImageLoading(false)}
                    resizeMode="cover"
                  />
                  {imageLoading && (
                    <ActivityIndicator
                      size="small"
                      color={Colors.blue}
                      style={styles.imageLoader}
                    />
                  )}
                </View>
                <View>
                  <Text style={styles.patientName}>
                    {item?.patientResponse?.fullName}
                  </Text>
                  <Text style={styles.patientId}>ID{item?.id}</Text>
                  <Text style={styles.patientDate}>
                    {moment(item?.appointmentDate).isSame(moment(), 'day')
                      ? 'Today'
                      : item?.appointmentDate}{' '}
                    |{' '}
                    {item?.appointmentStartingTime}
                  </Text>
                  {item?.appointmentType === 'Offline' && (
                    <View style={styles.addressRow}>
                      <Image
                        source={Images.locatiion123}
                        style={styles.addressIcon}
                        resizeMode="contain"
                      />
                      <Text numberOfLines={2} style={styles.addressText}>
                        {item?.doctorResponse?.address}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Patient status buttons */}
              {/* <Text style={styles.sectionTitle}>Select Patient Status</Text>
              <View style={styles.statusRow}>
                {[
                  {label: 'Arrived', status: 1},
                  {label: 'Left', status: 2},
                  {label: 'Consultation', status: 3},
                  {label: 'Waiting', status: 4},
                ].map(btn => {
                  const isActive = item?.patientStatus === btn.status;
                  return (
                    <TouchableOpacity
                      key={btn.status}
                      style={[
                        styles.statusButton,
                        isActive && {backgroundColor: Colors.font_blue},
                      ]}
                      // onPress={() => onChangePatientStatus?.(btn.status)}
                      onPress={() => {
                        setLocalStatus(btn.status); // update UI immediately
                        onChangePatientStatus?.(btn.status); // also notify parent/Redux
                      }}>
                      <Text
                        style={[
                          styles.statusButtonText,
                          isActive && {
                            color: Colors.white,
                            fontFamily: Fonts.SemiBold,
                          },
                        ]}>
                        {btn.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View> */}
              {item?.appointmentType === 'Offline' && (
                <>
                  <Text style={styles.sectionTitle}>Select Patient Status</Text>
                  <View style={styles.statusRow}>
                    {[
                      { label: 'Arrived', status: 1 },
                      { label: 'Left', status: 2 },
                      { label: 'Consultation', status: 3 },
                      { label: 'Waiting', status: 4 },
                    ].map(btn => {
                      const isActive = localStatus === btn.status;
                      return (
                        <TouchableOpacity
                          key={btn.status}
                          style={[
                            styles.statusButton,
                            isActive && { backgroundColor: Colors.font_blue },
                          ]}
                          onPress={() => {
                            setLocalStatus(btn.status);
                            onChangePatientStatus?.(btn.status);
                          }}>
                          <Text
                            style={[
                              styles.statusButtonText,
                              isActive && {
                                color: Colors.white,
                                fontFamily: Fonts.SemiBold,
                              },
                            ]}>
                            {btn.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}

              {item?.appointmentType === 'Online' &&
                item?.patientPrescription !== 'prescription' && (
                  <View style={styles.prescriptioncard}>
                    <View>
                      <Image source={Images.pdfIcon} style={styles.pdfIcon} />
                    </View>
                    <View style={styles.rightContainer}>
                      <View>
                        <Text style={styles.pdfName}>{t('Prescription')}</Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => openInBrowser(item.patientPrescription)}>
                        <View style={styles.downloadContainer}>
                          <Image
                            source={Images.icon_download}
                            style={styles.downloadIcon}
                          />
                        </View>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

              {/* Footer buttons */}
              {(selectedStatus === 1 || selectedStatus === 2) && (
                <View style={styles.footerRow}>
                  {selectedStatus === 1 && (
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => {
                        setDetailModalVisible(false);
                        onCancelAppointment?.(item);
                      }}>
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                  )}
                  {selectedStatus === 1 && (
                    <TouchableOpacity
                      style={[
                        styles.startButton,
                        !canStartConsultation && {
                          backgroundColor: Colors.gray,
                        },
                      ]}
                      disabled={!canStartConsultation}
                      onPress={() => {
                        setDetailModalVisible(false);
                        onStartConsultation?.(item);
                      }}>
                      <Text
                        style={
                          styles.startButtonText
                        }>
                        Start Consultation
                      </Text>
                    </TouchableOpacity>
                  )}
                  {selectedStatus === 2 && (
                    <TouchableOpacity
                      onPress={() => {
                        setData({
                          clinicId: item.clinicResponse?.id,
                          doctorId: item?.doctorResponse?.id,
                          patientId: item?.patientResponse?.id,
                          appointmentId: item.id,
                        });
                        setDetailModalVisible(false)
                        setmediamodal(true)
                      }}
                      style={{
                        backgroundColor:
                          item?.doctorPrescription &&
                            item?.doctorPrescription != '' &&
                            item?.doctorPrescription?.toLowerCase() != 'string'
                            ? Colors.light_blue2
                            : Colors.font_blue,
                        paddingHorizontal: 10,
                        height: verticalScale(50),
                        borderRadius: radiusScale(10),
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                      }}
                      disabled={
                        item?.doctorPrescription &&
                        item?.doctorPrescription != '' &&
                        item?.doctorPrescription?.toLowerCase() != 'string'
                      }>
                      <Text
                        style={{
                          color:
                            item?.doctorPrescription &&
                              item?.doctorPrescription != '' &&
                              item?.doctorPrescription?.toLowerCase() != 'string'
                              ? Colors.black
                              : Colors.white,
                          fontFamily: Fonts.Medium,
                          fontSize: fontScale(16),
                        }}>
                        {item?.doctorPrescription &&
                          item?.doctorPrescription != '' &&
                          item?.doctorPrescription?.toLowerCase() != 'string'
                          ? t('PrescriptionUploaded')
                          : t('AddPrescription')}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'row',
    marginVertical: '2%',
  },
  markCont: {
    width: '20%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailCont: {
    width: '77%',
  },
  detailContView: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    paddingHorizontal: 8,
    paddingBottom: 8,
    borderWidth: 0.8,
  },
  statusContView: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    flexDirection: 'row',
  },
  statusButton45: {
    borderTopRightRadius: 15,
    borderTopLeftRadius: 15,
    paddingHorizontal: 20,
    // borderBottomRightRadius:15,
    backgroundColor: Colors.blue,
  },
  statusButtonText45: {
    color: Colors.white,
    fontSize: 12,
  },
  slotDetailCont: {
    width: '80%',
  },
  slotDetailCont2: {
    flex: 1,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  colorIndicatorCont: {
    borderTopRightRadius: 15,
    borderBottomRightRadius: 15,
    borderWidth: 8,
    alignSelf: 'stretch',
  },
  detailHolder: {
    width: '90%',
  },
  modeCont: {
    borderRadius: 10,
    borderColor: Colors.blue,
    borderWidth: 0.5,
    width: '40%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '2%',
  },
  addressCont: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '85%',
    marginTop: '2%',
  },
  modeText: {
    fontSize: 16,
    color: Colors.blue,
  },
  expertiseNameText: {
    fontSize: 14,
    color: Colors.black,
  },
  buttonHolder: {
    width: '10%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 20,
    height: 20,
  },
  startTimeCont: {
    textAlign: 'center',
    color: Colors.time,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    alignItems: 'center',
  },
  closeCircle: {
    backgroundColor: Colors.white,
    borderRadius: 30,
    padding: 10,
    marginBottom: 5,
    zIndex: 2,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
  },
  modalTitle: {
    fontFamily: Fonts.SemiBold,
    // fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,

    fontSize: ResponsiveFont(18),
    color: Colors.black,
  },
  patientRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  patientImage: {
    width: (wp * 24) / 100,
    height: (wp * 24) / 100,
    borderRadius: 5,
    marginRight: 15,
  },
  patientName: { fontSize: ResponsiveFont(14), fontFamily: Fonts.SemiBold },
  patientId: { fontSize: ResponsiveFont(14), color: Colors.gray },
  patientDate: { fontSize: 14, color: Colors.gray },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    width: '80%',
  },
  addressIcon: { width: 15, height: 15, marginRight: 5 },
  addressText: {
    fontSize: ResponsiveFont(14),
    color: Colors.black,
    flexShrink: 1,
    resizeMode: 'contain',
  },
  sectionTitle: {
    marginTop: 10,
    marginBottom: 5,
    fontSize: ResponsiveFont(14),
    color: Colors.gray2,
  },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
    width: '100%',
  },
  statusButton: {
    flex: 1,
    marginHorizontal: 3,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.light_gray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusButtonText: {
    fontSize: ResponsiveFont(13),
    color: Colors.black,
  },

  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelButton: {
    flex: 0.4,
    backgroundColor: Colors.red,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  cancelButtonText: {
    color: Colors.red5,
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(14),
  },
  startButton: {
    flex: 0.6,
    marginLeft: 10,
    backgroundColor: Colors.font_blue,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  startButtonText: {
    color: Colors.white,
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(14),
  },
  imageLoader: {
    position: 'absolute',
    top: '40%',
    left: '40%',
  },
  prescriptioncard: {
    width: horizontalScale(350),
    // height: verticalScale(85),
    borderColor: '#C8E9FF',
    borderRadius: radiusScale(10),
    borderWidth: 1,
    marginVertical: verticalMarginScale(5),
    flexDirection: 'row',
    // justifyContent: 'space-between',
    // alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(16),
  },
  pdfIcon: {
    width: horizontalScale(40),
    height: verticalScale(40),
    marginRight: horizontalMarginScale(10),
  },
  pdfName: {
    fontFamily: Fonts.Bold,
    fontSize: fontScale(16),
    color: '#323232',
  },
  rightContainer: {
    width: horizontalScale(250),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  downloadContainer: {
    width: horizontalScale(25),
    height: verticalScale(25),
    borderRadius: radiusScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadIcon: {
    width: horizontalScale(40),
    height: verticalScale(40),
    borderRadius: radiusScale(10),
  },
});
