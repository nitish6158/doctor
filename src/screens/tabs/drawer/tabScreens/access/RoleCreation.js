import React from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Modal,
  TouchableOpacity,
} from 'react-native';
import {Images, WindowWidth as wp, Colors, Fonts} from '../../../../../assets';
import {useTranslation} from '../../../../../components/customhooks';
import {CustomTextInput} from '../../../../../components/input';
import {MobileNumberInput} from '../../../../../components/input';
import {CustomDropdown} from '../../../../../components/dropdown';
import {CustomButton} from '../../../../../components/button';
import {AccessStyles} from './AccessStyles';
import {Loader} from '../../../../../components/modal';
const RoleCreation = ({
  roleName,
  setRoleName,
  discription,
  setDiscription,
  handleAddUpdateRolePress,
  isEditingRole,
  moduleList = [],
  loading = false,
  modules,
  setModules,
  selectedRoleForViewEdit,
  selectedRoleForViewEditType,
}) => {
  const t = useTranslation();

  const toggleAction = (moduleId, action) => {
    setModules(prev =>
      prev.map(m =>
        m.id === moduleId ? {...m, [action]: m[action] === 1 ? 0 : 1} : m,
      ),
    );
  };

  const RenderModules = ({item}) => {
    const actions = ['addAction', 'updateAction', 'viewAction', 'deleteAction'];

    return (
      <View style={AccessStyles.listingcard}>
        <View style={AccessStyles.cardUpper3}>
          <Text style={AccessStyles.cardHeading3}>{item.moduleName}</Text>
        </View>
        <View style={[AccessStyles.saprator, {width: '100%'}]} />

        <View style={AccessStyles.viewEditCont4}>
          {actions.map(action => {
            const isSelected = item[action] === 1;
            return (
              <TouchableOpacity
                key={action}
                onPress={() => {
                  if (selectedRoleForViewEditType == 'edit') {
                    toggleAction(item.id, action);
                  }
                }}
                activeOpacity={selectedRoleForViewEditType == 'edit' ? 0.2 : 1}
                style={[
                  AccessStyles.box,
                  {
                    backgroundColor: isSelected ? Colors.blue : Colors.boxBack,
                  },
                ]}>
                <Image
                  source={
                    action === 'addAction'
                      ? Images.plusAccess
                      : action === 'updateAction'
                      ? Images.penAccess
                      : action === 'viewAction'
                      ? Images.viewAccess
                      : Images.statusAccess
                  }
                  style={[
                    AccessStyles.statusIcon,
                    {
                      tintColor: isSelected ? Colors.white : Colors.disable,
                    },
                  ]}
                />
                <Text
                  style={[
                    AccessStyles.cardHeading3,
                    {
                      color: isSelected ? Colors.white : Colors.disable,
                    },
                  ]}>
                  {t(action)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderFooter = () => (
    <CustomButton
      title={
        !selectedRoleForViewEditType == 'edit' ? t('AddRole') : t('UpdateRole')
      }
      onPress={handleAddUpdateRolePress}
      backgroundColor={Colors.blue}
      textColor={Colors.white}
      width="100%"
      marginVertical="7%"
    />
  );

  return (
    <>
      <CustomTextInput
        heading={t('RoleName')}
        placeholder={t('Enter')}
        value={roleName}
        onChangeText={setRoleName}
        type="text"
        width="95%"
        required={true}
        editable={selectedRoleForViewEditType == 'edit'}
      />

      <CustomTextInput
        heading={t('EnterDescription')}
        placeholder={t('Enter')}
        value={discription}
        onChangeText={setDiscription}
        type="text"
        width="95%"
        required={true}
        editable={selectedRoleForViewEditType == 'edit'}
      />

      <View style={AccessStyles.slotTextCont}>
        <Text style={AccessStyles.slotText2}>{t('SelectPermissions')}</Text>
      </View>

      <>
        {loading ? (
          <Loader visible={loading} />
        ) : (
          <>
            {modules?.length > 0 ? (
              <>
                <FlatList
                  data={modules}
                  renderItem={RenderModules}
                  keyExtractor={item => String(item.id)}
                  contentContainerStyle={AccessStyles.listContainer}
                  showsVerticalScrollIndicator={false}
                  ListFooterComponent={
                    selectedRoleForViewEditType == 'edit'
                      ? renderFooter()
                      : null
                  }
                />
              </>
            ) : (
              <View style={AccessStyles.NoDataFoundContainer}>
                <Image
                  source={Images.nodatafound}
                  style={AccessStyles.NoDataFound}
                />
              </View>
            )}
          </>
        )}
      </>
    </>
  );
};

export default RoleCreation;
