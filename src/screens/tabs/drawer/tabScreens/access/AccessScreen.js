import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
} from 'react-native';
import {I18nManager} from 'react-native';
import {Images} from '../../../../../assets';
import {AccessStyles} from './AccessStyles';
import {useTranslation} from '../../../../../components/customhooks';
import {ToastMsg} from '../../../../../components/Toast';
import {
  validateEmail,
  validateUserName,
} from '../../../../../utility/Validator';
import {
  AvailabilityModal,
  BlockUserModal,
  CustomAlertModal,
  Loader,
} from '../../../../../components/modal';
import {
  ClearStaffStatus,
  BlockStaffAction,
  CreateRoleAction,
  CreateStaffAction,
  FetchCreatedRoleAction,
  FetchCreatedStaffAction,
  FetchAllModulesAction,
} from '../../../../../Redux/actions';
import {connect} from 'react-redux';
import {END_POINT} from '../../../../../Redux/config';
import {getRequest} from '../../../../../Redux/config';
import AppWrapper from '../../../../../components/AppWrapper';
import AllRoles from './AllRoles';
import AllStaff from './AllStaff';
import RoleCreation from './RoleCreation';
import StaffCreation from './StaffCreation';
import {ToggleButton} from '../../../../../components/button';
import { useLanguage } from '../../../../../context/LanguageContext';
const AccessScreen = props => {
  const t = useTranslation();
    const { appLanguage } = useLanguage();

  const [isRoleTabActive, setIsRoleTabActive] = useState(true);
  const [isRoleCraationTabActive, setIsRoleCraationTabActive] = useState(false);
  const [isStaffCreationTabActive, setIsStaffCreationTabActive] =
    useState(false);
  const [countryArr, setCountryArr] = useState([]);
  const [phone, setPhone] = useState('');
  const [selectedCode, setSelectedCode] = useState(
    {
      code: props?.userData?.code,
      name: 'something',
    } || {},
  );
  const [modalMassage, setModalMassage] = useState(t('AccessAdded'));
  const [isAccessModalVisible, setIsAccessModalVisible] = useState(false);
  const [blockUserModalVisible, setBlockUserModalVisible] = useState(false);
  const [alertModalVisible, setAlertModalVisible] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profile, setProfile] = useState({});
  const [roleId, setRoleId] = useState(0);

  const [roleName, setRoleName] = useState('');
  const [discription, setDiscription] = useState('');
  const [modules, setModules] = useState([]);

  const [selectedRoleForViewEdit, setSelectedRoleForViewEdit] = useState(null);
  const [selectedRoleForViewEditType, setSelectedRoleForViewEditType] =
    useState('edit');
  const [selectedStaffForViewEdit, setSelectedStaffForViewEdit] =
    useState(null);
  const [selectedStaffForViewEditType, setSelectedStaffForViewEditType] =
    useState('edit');

  useEffect(() => {
    fetchAllModules(); // responsible for getting the value of props.getModulesData
    fetchAllExistingRoles(); // responsible for getting the value of props.getModulesData
    fetchAllExistingStaff(); // responsible for getting the value of props.getModulesData
    fetchDoctorCountry(); // for gettting  value in the countryArr
  }, []);

  useEffect(() => {
    if (props.getModulesData) {
      setModules(
        props?.getModulesData?.map(m => ({
          ...m,
          addAction: m.addAction || 0,
          updateAction: m.updateAction || 0,
          deleteAction: m.deleteAction || 0,
          viewAction: m.viewAction || 0,
          downloadAction: m.downloadAction || 0,
          isAllActionSelect: 0,
        })),
      );
    }
  }, [props.getModulesData]);

  const fetchAllModules = async () => {
    await props.FetchAllModulesAction(appLanguage?.toLowerCase());
  };

  const fetchAllExistingRoles = async () => {
    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      status: 1,
      direction: '',
      filterByFieldName: '',
      clinicId: 0,
      doctorId: props?.userId,
      languageType: appLanguage?.toLowerCase(),
    };
    await props.FetchCreatedRoleAction(reqParam);
  };

  const fetchAllExistingStaff = async () => {
    const reqParam = {
      pageIndex: 0,
      pageSize: 500,
      searchText: '',
      direction: '',
      filterByFieldName: '',
      clinicId: 0,
      doctorId: props?.userId,
      languageType: appLanguage?.toLowerCase(),
    };
    await props.FetchCreatedStaffAction(reqParam);
  };

  const fetchDoctorCountry = async () => {
    try {
      const data = await getRequest(
        END_POINT.getCountry(appLanguage?.toLowerCase()),
      );
      if (data && data?.data) {
        setCountryArr(data?.data);
      }
    } catch (err) {
      console.warn('Error fetching specializations:', err);
    }
  };

  const BlockUser = async data => {
    const payload = {
      id: data.id,
      status: data.status === 1 ? 0 : 1, // Toggle status
    };
    await props.BlockStaffAction(payload);
  };

  const onPressViewEditRole = (item, type) => {
    setSelectedRoleForViewEdit(item);
    setSelectedRoleForViewEditType(type);
    setIsRoleCraationTabActive(true);
    setRoleName(item.roleName);
    setDiscription(item.roleDescription);

    const allModules = props.getModulesData || [];
    // const roleModules = item.roleModuleMappingResponseList || [];

    // Create a map of role's existing modules for quick lookup
    const roleModules = item.roleModuleMappingResponseList || [];
    const roleModuleMap = roleModules.reduce((acc, mod) => {
      acc[mod.moduleId] = mod; // ✅ use moduleId to match with master list
      return acc;
    }, {});

    if (type === 'edit') {
      // Merge role's permissions into the full module list
      const mergedModules = allModules.map(m => {
        // const existing = roleModuleMap[m.id];
        const existing = roleModuleMap[m.id]; // ✅ because m.id === roleModule.moduleId

        return {
          ...m,
          addAction: existing ? existing.addAction : 0,
          updateAction: existing ? existing.updateAction : 0,
          deleteAction: existing ? existing.deleteAction : 0,
          viewAction: existing ? existing.viewAction : 0,
          downloadAction: existing ? existing.downloadAction : 0,
          isAllActionSelect:
            existing &&
            existing.addAction &&
            existing.updateAction &&
            existing.deleteAction &&
            existing.viewAction &&
            existing.downloadAction
              ? 1
              : 0,
        };
      });
      setModules(mergedModules);
    } else {
      // For view mode: only show assigned modules with their actions
      setModules(roleModules);
    }
  };

  const onPressViewEditStaff = (item, type) => {
    setSelectedStaffForViewEdit(item);
    setSelectedStaffForViewEditType(type);
    setFullName(item.userName);
    setEmail(item.email);
    setPhone(item.mobileNo);
    setPassword(item.password);
    setProfile(item.roleResponsePayload);
    setRoleId(item.roleId);
    setIsStaffCreationTabActive(true);
  };

  const handleAddUpdateRolePress = async () => {
    if (!roleName) {
      ToastMsg(t('PleaseEnterRoleName'), 'bottom');
      return false;
    }

    if (!discription) {
      ToastMsg(t('EnterDescription'), 'bottom');
      return false;
    }

    const moduleRequestList = modules
      .filter(
        m =>
          m.addAction ||
          m.updateAction ||
          m.deleteAction ||
          m.viewAction ||
          m.downloadAction,
      )
      .map(m => ({
        id: m.id || 0,
        moduleAction: 0,
        moduleName: m.moduleName,
        parentModuleName: m.parentModuleName,
        moduleCode: m.moduleCode,
        addAction: m.addAction,
        updateAction: m.updateAction,
        deleteAction: m.deleteAction,
        viewAction: m.viewAction,
        downloadAction: m.downloadAction,
        isAllActionSelect:
          m.addAction && m.updateAction && m.deleteAction && m.viewAction
            ? 1
            : 0,
      }));

    if (!moduleRequestList || moduleRequestList?.length == 0) {
      ToastMsg(t('SelectAtLeastOnePermission'), 'bottom');
      return false;
    }

    if (!selectedRoleForViewEdit) {
      setModalMassage(t('NewRoleCreated'));
    } else {
      setModalMassage(t('RoleUpdated'));
    }

    const reqParam = {
      id: selectedRoleForViewEdit ? selectedRoleForViewEdit?.id : 0, // if creating new role than 0 or if editing an existing one than give id
      clinicId: 0,
      doctorId: props?.userId,
      roleName,
      roleDescription: discription,
      moduleRequestList,
      languageType: appLanguage?.toLowerCase(),
      allModuleSelected: moduleRequestList.every(m => m.isAllActionSelect === 1)
        ? true
        : false,
    };

    console.log(reqParam);
    await props.CreateRoleAction(reqParam);
  };

  const handleAddUpdateStaffPress = async () => {
    if (!fullName) {
      ToastMsg('Please Enter Full Name', 'bottom');
      return false;
    }
    if (!validateUserName(fullName)) {
      ToastMsg('Enter Valid Full Name', 'bottom');
      return false;
    }
    if (!email) {
      ToastMsg(t('PleaseEmailId'), 'bottom');
      return false;
    }
    if (!validateEmail(email)) {
      ToastMsg(t('ValidEmailId'), 'bottom');
      return false;
    }
    if (!password && !selectedStaffForViewEdit) {
      ToastMsg(t('PleasePassword'), 'bottom');
      return false;
    }
    if (profile == {}) {
      ToastMsg(t('SelectProfile'), 'bottom');
      return false;
    }

    if (!selectedStaffForViewEdit) {
      setModalMassage(t('NewStaffCreated'));
    } else {
      setModalMassage(t('StaffDetailsUpdated'));
    }

    const reqParam = {
      id: selectedStaffForViewEdit ? selectedStaffForViewEdit?.id : 0, // to create a new role send it as zero or existing than send it as the selected one for edit
      userName: fullName,
      password: password,
      email: email,
      doctorId: props?.userId,
      mobileNo: phone,
      profile: profile?.roleName,
      languageType: appLanguage?.toLowerCase(),
      roleId: profile?.id, // selected profile's role id from  props?.getCreatedRoleData
      clinicId: 0,
    };
    console.log(reqParam);

    await props.CreateStaffAction(reqParam);
  };

  const ClearReducer = async () => {
    await props.ClearStaffStatus();
  };

  const setInitialState = () => {
    setIsRoleTabActive(true);
    setIsRoleCraationTabActive(false);
    setIsStaffCreationTabActive(false);
    setModalMassage(t('AccessAdded'));

    setFullName('');
    setEmail('');
    setPassword('');
    setProfile('');
    setRoleId(0);

    setIsAccessModalVisible(false);
    setRoleName('');
    setDiscription('');
    setModules(
      props?.getModulesData?.map(m => ({
        ...m,
        addAction: m.addAction || 0,
        updateAction: m.updateAction || 0,
        deleteAction: m.deleteAction || 0,
        viewAction: m.viewAction || 0,
        downloadAction: m.downloadAction || 0,
        isAllActionSelect: 0,
      })),
    );
    setSelectedRoleForViewEdit(null);
    setSelectedRoleForViewEditType('edit');
    setSelectedStaffForViewEdit(null);
    setSelectedStaffForViewEditType('edit');
  };

  useEffect(() => {
    if (
      props?.createRoleResponseCode &&
      props?.createRoleResponseCode === 200
    ) {
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setInitialState();
        fetchAllExistingRoles();
      }, 1500);
      ClearReducer();
    } else if (props?.createRoleResponseCode && props?.errMsg !== null) {
      ToastMsg(props?.errMsg, 'bottom');
      ClearReducer();
    }
  }, [props?.createRoleResponseCode]);

  useEffect(() => {
    if (
      props?.createStaffResponseCode &&
      props?.createStaffResponseCode === 200
    ) {
      setIsAccessModalVisible(true);
      setTimeout(() => {
        setInitialState();
        fetchAllExistingStaff();
      }, 1500);
      ClearReducer();
    } else if (props?.createStaffResponseCode && props?.errMsg !== null) {
      ToastMsg(props?.errMsg, 'bottom');
      ClearReducer();
    }
  }, [props?.createStaffResponseCode]);

  useEffect(() => {
    if (props.blockStaffResponseCode === 200) {
      fetchAllExistingStaff();
      props.ClearStaffStatus(); // Clean state
    } else if (props.blockStaffResponseCode && props.errMsg) {
      ToastMsg(props.errMsg, 'bottom');
      props.ClearStaffStatus();
    }
  }, [props.blockStaffResponseCode]);

  useEffect(() => {
    if (props.blockRoleResponseCode === 200) {
      fetchAllExistingRoles();
      props.ClearStaffStatus(); // Clean state
    } else if (props.blockRoleResponseCode && props.errMsg) {
      ToastMsg(props.errMsg, 'bottom');
      props.ClearStaffStatus();
    }
  }, [props.blockRoleResponseCode]);

  return (
    <AppWrapper>
      <ImageBackground
        source={Images.backgroundImage}
        style={AccessStyles.background}
        resizeMode="cover">
        <View style={AccessStyles.header}>
          <View style={AccessStyles.header5}>
            <TouchableOpacity
              style={AccessStyles.backIconContainer}
              onPress={() => {
                if (isStaffCreationTabActive) {
                  setInitialState();
                  setIsRoleTabActive(false);
                } else if (isRoleCraationTabActive) {
                  setInitialState();
                  setIsRoleTabActive(true);
                } else {
                  props.navigation.goBack();
                }
              }}>
              <Image
                source={Images.back_Icon}
                style={[
                  AccessStyles.backIcon,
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
            <View style={AccessStyles.centerContainer}>
              <Text style={AccessStyles.tabName}>{t('access')}</Text>
            </View>
          </View>
        </View>
        <View style={AccessStyles.bottomView}>
          <View
            style={[AccessStyles.floaterContainer, {paddingVertical: '3%'}]}>
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <ToggleButton
                isActive={isRoleTabActive}
                onToggle={setIsRoleTabActive}
                leftText={t('Role')}
                rightText={t('Staff')}
                width="95%"
              />
            )}
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <>
                {isRoleTabActive ? (
                  <AllRoles
                    allRolesData={props?.getCreatedRoleData}
                    loading={props.loading}
                    onPressViewEditRole={onPressViewEditRole}
                    permissions={props.permissions}
                    setAlertModalVisible={setAlertModalVisible}
                    doctorStaff={props?.userData?.doctorStaff}
                  />
                ) : (
                  <AllStaff
                    allStaffData={props?.getCreatedStaffData}
                    loading={props.loading}
                    onPressViewEditStaff={onPressViewEditStaff}
                    permissions={props.permissions}
                    setAlertModalVisible={setAlertModalVisible}
                    doctorStaff={props?.userData?.doctorStaff}
                    onPressSwitch={user => {
                      setSelectedUser(user);
                      setBlockUserModalVisible(true);
                    }}
                  />
                )}
              </>
            )}
            {isRoleCraationTabActive && (
              <RoleCreation
                roleName={roleName}
                setRoleName={setRoleName}
                discription={discription}
                setDiscription={setDiscription}
                handleAddUpdateRolePress={handleAddUpdateRolePress}
                isEditingRole={false}
                moduleList={
                  selectedRoleForViewEdit?.moduleRequestList
                    ? selectedRoleForViewEdit?.moduleRequestList
                    : props.getModulesData
                }
                loading={props.loading}
                modules={modules}
                setModules={setModules}
                selectedRoleForViewEdit={selectedRoleForViewEdit}
                selectedRoleForViewEditType={selectedRoleForViewEditType}
              />
            )}
            {isStaffCreationTabActive && (
              <StaffCreation
                fullName={fullName}
                setFullName={setFullName}
                email={email}
                setEmail={setEmail}
                phone={phone}
                setPhone={setPhone}
                selectedCode={selectedCode}
                setSelectedCode={setSelectedCode}
                countryArr={countryArr}
                password={password}
                setPassword={setPassword}
                profile={profile}
                setProfile={setProfile}
                profileArray={props?.getCreatedRoleData}
                handleAddUpdateStaff={handleAddUpdateStaffPress}
                selectedStaffForViewEdit={selectedStaffForViewEdit}
                selectedStaffForViewEditType={selectedStaffForViewEditType}
                permissions={props.permissions}
              />
            )}
            {!isRoleCraationTabActive && !isStaffCreationTabActive && (
              <>
                {isRoleTabActive == false && !props?.getCreatedRoleData ? (
                  <></>
                ) : (
                  <TouchableOpacity
                    style={AccessStyles.adderCont}
                    onPress={() => {
                      if (props?.userData?.doctorStaff) {
                        if (props.permissions?.['setaccess']?.add === true) {
                          if (isRoleTabActive) {
                            setSelectedRoleForViewEdit(null);
                            setSelectedRoleForViewEditType('edit');
                            setRoleName('');
                            setDiscription('');
                            setModules(
                              props?.getModulesData?.map(m => ({
                                ...m,
                                addAction: m.addAction || 0,
                                updateAction: m.updateAction || 0,
                                deleteAction: m.deleteAction || 0,
                                viewAction: m.viewAction || 0,
                                downloadAction: m.downloadAction || 0,
                                isAllActionSelect: 0,
                              })),
                            );
                            setIsRoleCraationTabActive(true);
                          } else {
                            setSelectedStaffForViewEdit(null);
                            setSelectedStaffForViewEditType('edit');
                            setFullName('');
                            setEmail('');
                            setPhone('');
                            setPassword('');
                            setProfile('');
                            setRoleId(0);
                            setIsStaffCreationTabActive(true);
                          }
                        } else {
                          setAlertModalVisible(true);
                          return false;
                        }
                      } else {
                        if (isRoleTabActive) {
                          setSelectedRoleForViewEdit(null);
                          setSelectedRoleForViewEditType('edit');
                          setRoleName('');
                          setDiscription('');
                          setModules(
                            props?.getModulesData?.map(m => ({
                              ...m,
                              addAction: m.addAction || 0,
                              updateAction: m.updateAction || 0,
                              deleteAction: m.deleteAction || 0,
                              viewAction: m.viewAction || 0,
                              downloadAction: m.downloadAction || 0,
                              isAllActionSelect: 0,
                            })),
                          );
                          setIsRoleCraationTabActive(true);
                        } else {
                          setSelectedStaffForViewEdit(null);
                          setSelectedStaffForViewEditType('edit');
                          setFullName('');
                          setEmail('');
                          setPhone('');
                          setPassword('');
                          setProfile('');
                          setRoleId(0);
                          setIsStaffCreationTabActive(true);
                        }
                      }
                    }}>
                    <Image source={Images.adder} style={AccessStyles.adder} />
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </View>

        <AvailabilityModal
          heading={modalMassage}
          isModalOpen={isAccessModalVisible}
          onClose={() => {
            setIsAccessModalVisible(false);
          }}
          type={'accessAdded'}
        />

        <Loader visible={props.loading} />
        <BlockUserModal
          isModalOpen={blockUserModalVisible}
          heading={
            selectedUser?.status === 1
              ? 'BlockUserConfirmation'
              : 'UnblockUserConfirmation'
          }
          image={
            selectedUser?.status === 1
              ? Images.blockuser
              : Images.sucessQuestion
          }
          onClose={() => {
            setBlockUserModalVisible(false);
            setSelectedUser(null);
          }}
          onConfirmBlock={user => {
            BlockUser(user);
            setBlockUserModalVisible(false);
          }}
          selectedUser={selectedUser}
        />
        <CustomAlertModal
          visible={alertModalVisible}
          onClose={() => setAlertModalVisible(false)}
          heading={t('AccessDenied')}
          subheading={t('NoPermissionForThisAction')}
        />
      </ImageBackground>
    </AppWrapper>
  );
};

const mapStateToProps = state => {
  return {
    userId: state.authReducer.userId,
    loading: state.staffReducer.loading,

    createRoleResponseCode: state.staffReducer.createRoleResponseCode,
    createStaffResponseCode: state.staffReducer.createStaffResponseCode,
    getCreatedRoleData: state.staffReducer.getCreatedRoleData?.roleList || [],
    getCreatedStaffData:
      state.staffReducer.getCreatedStaffData?.adminResponsePayloadList || [],
    getModulesData: state.staffReducer.getModulesData,

    blockStaffResponseCode: state.staffReducer.blockStaffResponseCode,
    blockRoleResponseCode: state.staffReducer.blockRoleResponseCode,

    errMsg: state.staffReducer.errMsg,

    userData: state.authReducer.userData,
    permissions: state.authReducer.permissions,
  };
};
const mapDispatchToProps = {
  BlockStaffAction,
  ClearStaffStatus,

  CreateRoleAction,
  CreateStaffAction,
  FetchCreatedRoleAction,
  FetchCreatedStaffAction,
  FetchAllModulesAction,
};

export default connect(mapStateToProps, mapDispatchToProps)(AccessScreen);
