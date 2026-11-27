import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ImageBackground,
  FlatList,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
} from 'react-native';
import { I18nManager } from 'react-native';
import {
  Images,
  Colors,
  WindowHeight as hp,
  Fonts,
  ResponsiveFont,
} from '../../../../../assets';
import { LocationStyles } from './LocationStyles';
import { MyquestionsStyles } from '../questions/MyquestionsStyles';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import { CustomButton } from '../../../../../components/button';
import { useTransition } from 'react';
import {
  AddLocationModal,
  AvailabilityModal,
  CustomAlertModal,
  DeleteLocationModal,
  Loader,
} from '../../../../../components/modal';
import {
  AddLocationAction,
  GetLocationAction,
  UpdateUserInfo,
} from '../../../../../Redux/actions';
import { connect } from 'react-redux';
import { ToastMsg } from '../../../../../components/Toast';
import {
  ClearLocationStatus,
  DeleteLocationAction,
} from '../../../../../Redux/actions/LocationAction';
import { useTranslation } from '../../../../../components/customhooks';
import { useLanguage } from '../../../../../context/LanguageContext';
const locations = [
  {
    id: '1',
    title: 'Work 1',
    address:
      '209, 1st Floor, Right Wing, MPSEDC STP Building, Electronic Complex, Pardesipura, Indore, Madhya Pradesh, India-452010',
  },
  {
    id: '2',
    title: 'Work 2',
    address:
      '209, 1st Floor, Right Wing, MPSEDC STP Building, Electronic Complex, Pardesipura, Indore, Madhya Pradesh, India-452010',
  },
  {
    id: '3',
    title: 'Clinic 34543',
    address:
      '209, 1st Floor, Right Wing, MPSEDC STP Building, Electronic Complex, Pardesipura, Indore, Madhya Pradesh, India-452010',
  },
  {
    id: '7',
    title: 'Work 1654',
    address:
      '209, 1st Floor, Right Wing, MPSEDC STP Building, Electronic Complex, Pardesipura, Indore, Madhya Pradesh, India-452010',
  },
  {
    id: '8',
    title: 'Work 56',
    address: 'rajpur area India-452010',
  },
  {
    id: '9',
    title: 'Clinic 1',
    address: 'Chavvani road India-452010',
  },
];

const LocationScreen = props => {
  const t = useTranslation();
  const { appLanguage } = useLanguage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLocationAddModalOpen, setIsLocationAddModalOpen] = useState(false);
  const [isLocationUpdateModalOpen, setIsLocationUpdateModalOpen] =
    useState(false);
  const [locationName, setLocationName] = useState('');
  const [buildingDetail, setBuildingDetail] = useState('');
  const [address, setAddress] = useState('');
  const [fees, setFees] = useState('');
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [updateLocationId, setUpdateLocationId] = useState(0);

  const [isUpdate, setIsUpdate] = useState(false);
  const [idForDelete, setIdForDelete] = useState(null);
  const [selectedExpertise, setSelectedExpertise] = useState([]);
  const [alertModalVisible, setAlertModalVisible] = useState(false);

  const renderItem = ({ item }) => (
    <ListingCard customStyles={LocationStyles.card1}>
      <View style={LocationStyles.firstBox}>
        <View style={LocationStyles.ButtonContainer}>
          <Image
            source={Images.icon_map}
            style={LocationStyles.icon}
            resizeMode="contain"
          />
        </View>
      </View>
      <View style={LocationStyles.locationText}>
        <Text style={LocationStyles.title}>{item.locationName}</Text>
        {item.buildingName && (
          <Text style={LocationStyles.buildingName}>{item.buildingName}</Text>
        )}
        <Text style={LocationStyles.buildingName}>{item.address}</Text>
        <Text style={LocationStyles.buildingName}>
          {t('Fees')}
          {': '}
          {item.fees}
        </Text>

        {item.expertiseName && item.expertiseName.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 }}>
            {item.expertiseName.map((exp, idx) => (
              <View
                key={idx}
                style={{
                  backgroundColor: exp.color || Colors.blue,
                  borderRadius: 6,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  marginRight: 6,
                  marginTop: 4,
                }}>
                <Text style={{ color: 'white', fontSize: 12 }}>
                  {exp.expertiseName}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={LocationStyles.ButtonParent}>
        <TouchableOpacity
          style={LocationStyles.ButtonContainer}
          onPress={() => {
            if (props?.userData?.doctorStaff) {
              if (props.permissions?.['mylocation']?.update === true) {
                onEdit(item);
              } else {
                setAlertModalVisible(true);
              }
            } else {
              onEdit(item);
            }
          }}>
          <Image
            source={Images.edit}
            style={LocationStyles.icon}
            resizeMode="contain"
          />
        </TouchableOpacity>

        {props?.getLocationData?.length > 1 && (
          <TouchableOpacity
            style={[LocationStyles.ButtonContainer, { marginTop: '5%' }]}
            onPress={() => {
              setIsDeleteModalVisible(true), setIdForDelete(item.id);
            }}>
            <Image
              source={Images.icon_delete}
              style={LocationStyles.icon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        )}
      </View>
    </ListingCard>
  );

  const AddLocation = () => {
    if (!locationName) {
      ToastMsg(t('EnterLocationName'), 'bottom');
      return false;
    }

    if (!address) {
      ToastMsg(t('EnterAddress'), 'bottom');
      return false;
    }

    if (!fees) {
      ToastMsg(t('EnterFeesForLocation'), 'bottom');
      return false;
    }

    if (!selectedExpertise || selectedExpertise.length === 0) {
      ToastMsg(t('PleaseSelectExpertise'), 'bottom');
      return false;
    }

    // ✅ format expertise for backend
    const formattedExpertise = selectedExpertise.map(item => ({
      color: item.color || '#000000', // default color if not present
      expertiseName: item.expertiseName || item, // handle case if it's just a string
    }));

    let reqParam = {
      id: updateLocationId,
      doctorId: props.userId,
      locationName: locationName,
      buildingName: buildingDetail,
      address: address,
      fees: fees,
      appLanguage: appLanguage?.toLowerCase(),
      expertiseName: formattedExpertise, // ✅ now matches backend payload
    };

    onAddNewLocation(reqParam);
  };

  const onEdit = item => {
    setIsUpdate(true);
    setIsModalOpen(true);
    setLocationName(item.locationName);
    setBuildingDetail(item.buildingName);
    setAddress(item.address);
    setFees(item?.fees);
    setUpdateLocationId(item.id);

    // ✅ ensure expertise gets loaded
    setSelectedExpertise(item.expertiseName || []);
  };

  // const AddLocation = () => {
  //   if (!locationName) {
  //     ToastMsg(t('EnterLocationName'), 'bottom');
  //     return false;
  //   }

  //   // if (!buildingDetail) {
  //   //     ToastMsg(t('EnterBuildingDetails'), 'bottom');
  //   //     return false;
  //   // }

  //   if (!address) {
  //     ToastMsg(t('EnterAddress'), 'bottom');
  //     return false;
  //   }

  //   if (!fees) {
  //     ToastMsg(t('EnterFeesForLocation'), 'bottom');
  //     return false;
  //   }

  //   let reqParam = {
  //     id: updateLocationId,
  //     doctorId: props.userId,
  //     locationName: locationName,
  //     buildingName: buildingDetail,
  //     address: address,
  //     fees: fees,
  //     appLanguage: appLanguage?.toLowerCase(),
  //   };
  //   onAddNewLocation(reqParam);
  // };

  // const onEdit = item => {
  //   setIsUpdate(true);
  //   setIsModalOpen(true);
  //   setLocationName(item.locationName);
  //   setBuildingDetail(item.buildingName);
  //   setAddress(item.address);
  //   setFees(item?.fees);
  //   setUpdateLocationId(item.id);
  // };

  const ClearStatus = async () => {
    await props.ClearLocationStatus();
  };
  const onConfirmDelete = async () => {
    await props.DeleteLocationAction(idForDelete);
  };
  const getAllLocations = async () => {
    // await props.GetLocationAction(props.userId);
  };
  const onAddNewLocation = async data => {
    await props.AddLocationAction(data);
  };
  const updateUserData = useCallback(async () => {
    const req = {
      doctorId: props?.userId,
      doctorStaffId: props?.userData?.doctorStaff
        ? props?.userData?.adminResponsePayload?.id
        : 0,
      appLanguage: appLanguage?.toLowerCase(),
    };
    await props.UpdateUserInfo(req);
  }, [props.userId]);

  // useEffect(() => {
  //     if (!props?.getLocationData) {
  //         getAllLocations()
  //     }
  // }, [props?.getLocationData])

  useEffect(() => {
    if (props?.deleteLocationResponseCode === 200) {
      ToastMsg(props.errMsg, 'bottom');
      setIsDeleteModalVisible(false);
      getAllLocations();
      updateUserData();
      setIdForDelete(null);
    }
    if (props?.addLocationResponseCode === 200) {
      setIsModalOpen(false);
      setIsLocationAddModalOpen(true);
      setTimeout(() => {
        setIsLocationAddModalOpen(false);
        setIsUpdate(false); // move this inside timeout, after modal closes
      }, 1100);
      getAllLocations();
      updateUserData();
      setLocationName('');
      setBuildingDetail('');
      setAddress('');
      setFees('');
      setUpdateLocationId(0);
    }
    // if (props?.addLocationResponseCode === 200) {
    //     setIsModalOpen(false)
    //     setIsLocationAddModalOpen(true)
    //     setTimeout(() => {
    //         setIsLocationAddModalOpen(false)
    //     }, 1100)
    //     getAllLocations()
    //     setIsUpdate(false)
    //     setLocationName("")
    //     setBuildingDetail("")
    //     setAddress("")
    //     setUpdateLocationId(0)
    // }
    else if (props?.errMsg != null && props.getLocationResponseCode != 200) {
      ToastMsg(props.errMsg, 'bottom');
    }
    ClearStatus();
  }, [
    props.addLocationResponseCode,
    props.deleteLocationResponseCode,
    props.getLocationResponseCode,
  ]);

  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={LocationStyles.background}
      resizeMode="cover">
      <View style={LocationStyles.topView}>
        <TouchableOpacity
          style={LocationStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}>
          <Image
            source={Images.back_Icon}
            style={[
              LocationStyles.backIcon,
              {
                transform: [
                  {
                    scaleX: I18nManager.isRTL ? -1 : 1,
                  },
                ],
              },
            ]}
          />
        </TouchableOpacity>
        <View style={LocationStyles.tabNameContainer}>
          <Text style={LocationStyles.tabName}>{t('MyLocations')}</Text>
        </View>
      </View>

      <View style={LocationStyles.bottomView}>
        <FloatingBackgroundCard
          customLocationStyles={LocationStyles.bottomView}>
          {props?.getLocationData && props?.getLocationData?.length != 0 ? (
            <FlatList
              data={props.getLocationData}
              keyExtractor={item => item.id}
              renderItem={renderItem}
              contentContainerStyle={{
                alignItems: 'center',
                marginVertical: '2%',
                paddingBottom: '20%',
              }}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={LocationStyles.NoDataFoundContainer}>
              {!props.loading && (
                <Image
                  source={Images.nodatafound}
                  style={LocationStyles.NoDataFound}
                />
              )}
            </View>
          )}
          <TouchableOpacity
            onPress={() => {
              if (props?.userData?.doctorStaff) {
                if (props.permissions?.['mylocation']?.add === true) {
                  setIsModalOpen(true);
                  setLocationName('');
                  setBuildingDetail('');
                  setAddress('');
                  setFees('');
                  setUpdateLocationId(0);
                  setSelectedExpertise([]); // reset expertise list
                } else {
                  setAlertModalVisible(true);
                }
              } else {
                setIsModalOpen(true);
                setLocationName('');
                setBuildingDetail('');
                setAddress('');
                setFees('');
                setUpdateLocationId(0);
                setSelectedExpertise([]); // reset expertise list
              }
            }}
            style={LocationStyles.ButtonStyle}>
            <Text style={LocationStyles.buttonText}>{t('AddNewLocation')}</Text>
          </TouchableOpacity>
        </FloatingBackgroundCard>
      </View>
      <AddLocationModal
        visible={isModalOpen}
        onClose={() => {
          setIsUpdate(false);
          setIsModalOpen(false);
          setLocationName('');
          setBuildingDetail('');
          setAddress('');
          setUpdateLocationId(0);
          setFees('');
        }}
        onAddNewLocation={AddLocation}
        locationName={locationName}
        setLocationName={setLocationName}
        buildingDetail={buildingDetail}
        setBuildingDetail={setBuildingDetail}
        address={address}
        setAddress={setAddress}
        isUpdate={isUpdate}
        fees={fees}
        setFees={setFees}
        selectedExpertise={selectedExpertise}
        setSelectedExpertise={setSelectedExpertise}
        getExpertiseData={props.getExpertiseData}
      />
      <DeleteLocationModal
        isModalOpen={isDeleteModalVisible}
        onClose={() => {
          setIsDeleteModalVisible(false);
        }}
        onConfirmDelete={onConfirmDelete}
      />
      <Loader visible={props.loading || props.tempLoad} />
      {/* <AvailabilityModal
                isModalOpen={isLocationAddModalOpen}
                onClose={() => (setIsLocationAddModalOpen(false))}
                type={!isUpdate ? "locationUpdate" : "locationAdd"}
                heading={!isUpdate ? t('LocationUpdated') : t('LocationAdded')}
            /> */}
      <AvailabilityModal
        isModalOpen={isLocationAddModalOpen}
        onClose={() => setIsLocationAddModalOpen(false)}
        type={!isUpdate ? 'locationAdd' : 'locationUpdate'}
        heading={!isUpdate ? t('LocationAdded') : t('LocationUpdated')}
      />
      <CustomAlertModal
        visible={alertModalVisible}
        onClose={() => setAlertModalVisible(false)}
        heading={t('AccessDenied')}
        subheading={t('NoPermissionForThisAction')}
      />
    </ImageBackground>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    userData: state.authReducer?.userData,
    tempLoad: state.authReducer?.tempLoad,
    loading: state.locationReducer.loading,
    addLocationResponseCode: state.locationReducer.addLocationResponseCode,
    deleteLocationResponseCode:
      state.locationReducer.deleteLocationResponseCode,
    getLocationResponseCode: state.locationReducer.getLocationResponseCode,
    errMsg: state.locationReducer.errMsg,
    addLocationData: state.locationReducer.addLocationData,
    // getLocationData: state.locationReducer.getLocationData,
    getLocationData: state.authReducer.userData?.locationResponseList,
    deleteLocationData: state.locationReducer.deleteLocationData,
    getExpertiseData:
      state.expertiseReducer.getExpertiseData?.expertiseName || [],
    permissions: state.authReducer.permissions,

  };
};

const mapDispatchToProps = {
  AddLocationAction,
  GetLocationAction,
  DeleteLocationAction,
  ClearLocationStatus,
  UpdateUserInfo,
};
export default connect(mapStateToProps, mapDispatchToProps)(LocationScreen);

// const onUpdateLocation = async () => {
//     setIsModalOpen(false)
//     setIsLocationUpdateModalOpen(true)
//     if (!locationName) {
//         ToastMsg('Please Enter Location Name', 'bottom');
//         return false;
//     }
//     if (!buildingDetail) {
//         ToastMsg('Please Enter Building Details', 'bottom');
//         return false;
//     }
//     if (!address) {
//         ToastMsg('Please Enter Address', 'bottom');
//         return false;
//     }

//     let reqParam = {
//         "id": updateLocationId,
//         "doctorId": props.userId,
//         "locationName": locationName,
//         "buildingName": buildingDetail,
//         "address": address
//     }
//     await props.AddLocationAction(reqParam);
//     getAllLocations();
// }
