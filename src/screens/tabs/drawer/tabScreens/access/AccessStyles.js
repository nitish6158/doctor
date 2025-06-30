import {
  WindowWidth as wp,
  Colors,
  ResponsiveFont,
  Fonts,
} from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const AccessStyles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  topView: {
    flex: 1.5,
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
  },
  bottomView: {
    flex: 8.5,
  },
  tabNameContainer: {
    width: '65%',
    alignItems: 'center',
    alignItems: 'flex-start',
  },
  tabNameContainer1: {
    width: '42%',
    alignItems: 'center',
    alignItems: 'flex-start',
  },
  permissionHeading: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    marginTop: '4%',
    marginBottom: '2%',
    color: Colors.black,
  },
  permissionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: '1.5%',
    width: wp * 95 / 100,
    borderWidth: 1.5,
    borderColor: Colors.borderColor,
    paddingVertical: (wp * 3.3) / 100,
    borderRadius: 13,
  },
  permissionLabel: {
    fontSize: ResponsiveFont(14),
    color: Colors.black,
    fontFamily: Fonts.Regular,
    lineHeight: ResponsiveFont(17.5),
    marginLeft: '3%',
  },
  buttonStyle: {
    marginTop: '8%',
    width: '100%',
  },
  NoAccessContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    flex: 1,

  },
  accessIcon: {
    width: (wp * 45) / 100,
    height: (wp * 45) / 100,
  },
  NoAddedAccess: {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(18),
    color: Colors.black,
    textAlign: 'center',
    width: '70%'
  },
  card: {
    width: wp * 95 / 100,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    paddingVertical: '5%',
    width: '100%',
    alignItems: 'center'
  },
  header: {
    flex: 1,
  },
  header5: {
    position: 'relative',
    justifyContent: 'center'
  },
  backIconContainer: {
    position: 'absolute',
    left: 0,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  backIcon: {
    width: wp * 5 / 100,
    height: wp * 5 / 100,
    resizeMode: 'contain',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabName: {
    fontFamily: Fonts.Medium,
    fontSize: ResponsiveFont(22),
    color: Colors.white,
  },
});
