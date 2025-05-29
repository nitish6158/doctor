import React, { useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  Image,
  Switch,
  FlatList,
} from 'react-native';
import { I18nManager } from 'react-native';
import { Images, Colors, Fonts, ResponsiveFont } from '../../../../../assets';
import { AccessStyles } from './AccessStyles';
import {
  FloatingBackgroundCard,
  ListingCard,
} from '../../../../../components/card';
import { useTranslation } from '../../../../../components/customhooks';
import { CustomTextInput } from '../../../../../components/input';
import { CustomButton } from '../../../../../components/button';
import { ToastMsg } from '../../../../../components/Toast';
import {
  validateEmail,
  validateFirstName,
  validateUserName,
} from '../../../../../utility/Validator';
import { AvailabilityModal } from '../../../../../components/modal';

const AccessScreen = props => {
  const t = useTranslation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [permission1, setPermission1] = useState(true);
  const [permission2, setPermission2] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isAccessModalVisible, setIsAccessModalVisible] = useState(false);

  // Replaced mockUsers with users state
  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'Shyam P',
      email: 'Shyam@gmail.com',
      access: true,
      allPermission: { permission1: true, permission2: false, permission3: true },
    },
    {
      id: 2,
      name: 'Shyam P',
      email: 'Shyam@gmail.com',
      access: false,
      allPermission: { permission1: false, permission2: true, permission3: true },
    },
    {
      id: 3,
      name: 'Shyam P',
      email: 'Shyam@gmail.com',
      access: true,
      allPermission: {
        permission1: false,
        permission2: false,
        permission3: true,
      },
    },
    {
      id: 4,
      name: 'Shyam P',
      email: 'Shyam@gmail.com',
      access: true,
      allPermission: { permission1: true, permission2: true, permission3: true },
    },
  ]);

  const handleRole = async () => {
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
    if (!password) {
      ToastMsg(t('PleasePassword'), 'bottom');
      return false;
    }

    const newUser = {
      id: users.length + 1,
      name: fullName,
      email: email,
      access: true,
      allPermission: {
        permission1: permission1,
        permission2: permission2,
        permission3: true,
      },
    };

    setUsers([...users, newUser]);

    setIsAccessModalVisible(true);

    setTimeout(() => {
      setIsAccessModalVisible(false);
      setFullName('');
      setEmail('');
      setPassword('');
      setPermission1(true);
      setPermission2(false);
      setIsEditing(false);
    }, 3000);
  };



  const renderUsers = ({ item }) => {
    return (
      <ListingCard customStyles={AccessStyles.card}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}>
          <Switch
            value={item.access}
            onValueChange={value => {
              // Optional: handle toggle logic
            }}
            trackColor={{ false: Colors.grey, true: Colors.blue }}
            thumbColor={item.access ? Colors.white : Colors.light_gray}
          />

          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={{ fontWeight: 'bold', color: Colors.black }}>
              {item.name}
            </Text>
            <Text style={{ color: Colors.gray }}>{item.email}</Text>
          </View>

          <TouchableOpacity
            onPress={() => {
              // Optional: handle permission view/edit
            }}>
            <Image source={Images.rightArrow} style={{ width: 16, height: 16 }} />
          </TouchableOpacity>
        </View>
      </ListingCard>
    );
  };

  return (
    <ImageBackground
      source={Images.backgroundImage}
      style={AccessStyles.background}
      resizeMode="cover">
      <View style={AccessStyles.topView}>
        <TouchableOpacity
          style={AccessStyles.tabNameContainer1}
          onPress={() => props.navigation.goBack()}>
          <Image source={Images.back_Icon} style={[AccessStyles.backIcon, {
            transform: [
              {
                scaleX: I18nManager.isRTL ? -1 : 1
              }]
          }]} />
        </TouchableOpacity>
        <View style={AccessStyles.tabNameContainer}>
          <Text style={AccessStyles.tabName}>Access</Text>
        </View>
      </View>

      <View style={AccessStyles.bottomView}>
        <FloatingBackgroundCard>
          {isEditing ? (
            <View style={{ width: '95%', paddingVertical: '5%' }}>
              <CustomTextInput
                heading={'Full Name'}
                placeholder={'Enter Full Name'}
                value={fullName}
                onChangeText={setFullName}
                type="text"
                width="100%"
              />
              <CustomTextInput
                heading={t('email')}
                placeholder={t('enterEmail')}
                value={email}
                onChangeText={setEmail}
                type="email"
                width="100%"
              />
              <CustomTextInput
                heading={t('password')}
                placeholder={t('enterPassword')}
                value={password}
                onChangeText={setPassword}
                type="password"
                width="100%"
              />

              <View style={{ width: '95%' }}>
                <Text style={AccessStyles.permissionHeading}>
                  Access Permission
                </Text>
              </View>

              <View style={AccessStyles.permissionItem}>
                <Text style={AccessStyles.permissionLabel}>Permission 1</Text>
                <Switch
                  value={permission1}
                  onValueChange={setPermission1}
                  trackColor={{ false: Colors.grey, true: Colors.blue }}
                  thumbColor={permission1 ? Colors.white : Colors.light_gray}
                />
              </View>

              <View style={AccessStyles.permissionItem}>
                <Text style={AccessStyles.permissionLabel}>Permission 2</Text>
                <Switch
                  value={permission2}
                  onValueChange={setPermission2}
                  trackColor={{ false: Colors.grey, true: Colors.blue }}
                  thumbColor={permission2 ? Colors.white : Colors.light_gray}
                />
              </View>
            </View>
          ) : (
            <>
              {users?.length > 0 ? (
                <FlatList
                  data={users}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderUsers}
                  contentContainerStyle={{ paddingBottom: 80, marginTop: '5%' }}
                />
              ) : (
                <View style={AccessStyles.NoAccessContainer}>
                  <Image
                    source={Images.access_Icon}
                    style={AccessStyles.accessIcon}
                  />
                  <Text style={AccessStyles.NoAddedAccess}>
                    You haven't added a role to your employee
                  </Text>
                </View>
              )}
            </>
          )}

          <CustomButton
            title={isEditing ? 'Save Access' : 'Add Access'}
            onPress={() => {
              if (isEditing) {
                handleRole();
              } else {
                setIsEditing(true);
              }
            }}
            backgroundColor={Colors.blue}
            textColor={Colors.white}
            width="95%"
          />
        </FloatingBackgroundCard>
      </View>
      <AvailabilityModal
        heading={'Access Added'}
        isModalOpen={isAccessModalVisible}
        onClose={() => {
          setIsAccessModalVisible(false)
        }}
        type={'accessAdded'}
      />

    </ImageBackground>
  );
};

export default AccessScreen;

// import React from 'react';
// import {
//     View,
//     Text,
//     ImageBackground,
//     FlatList,
//     TouchableOpacity,
//     Image,
// } from "react-native";
// import {
//     Images,
//     Colors,
//     Fonts,
//     ResponsiveFont
// } from '../../../../../assets';
// import { AccessStyles } from './AccessStyles';
// import { FloatingBackgroundCard, ListingCard } from '../../../../../components/card';
// import { useTranslation } from '../../../../../components/customhooks';

// const RolemanagementScreen = (props) => {
//     const t = useTranslation();

//     return (
//         <ImageBackground
//             source={Images.backgroundImage}
//             style={AccessStyles.background}
//             resizeMode="cover"
//         >
//             <View style={AccessStyles.topView}>
//                 <TouchableOpacity
//                     style={AccessStyles.tabNameContainer1}
//                     onPress={() => props.navigation.goBack()}
//                 >
//                     <Image source={Images.back_Icon} style={AccessStyles.backIcon} />
//                 </TouchableOpacity>
//                 <View style={AccessStyles.tabNameContainer}>
//                     <Text style={AccessStyles.tabName}>Add Role</Text>
//                 </View>
//             </View>

//             <View style={AccessStyles.bottomView}>
//                 <FloatingBackgroundCard>

//                 </FloatingBackgroundCard>
//             </View>
//         </ImageBackground>
//     );
// };

// export default RolemanagementScreen;
