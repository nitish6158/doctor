import {
  WindowWidth as wp,
  Colors,
  ResponsiveFont,
  Fonts,
} from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const AboutStyles = StyleSheet.create({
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
    width: '100%',
    alignItems: 'center',
  },
  tabNameContainer: {
    width: '53%',
    alignItems: 'center',
    alignItems: 'flex-start',
  },
  tabNameContainer1: {
    width: '35%',
    alignItems: 'center',
    alignItems: 'flex-start',
  },
  infoIconContainer: {
    marginTop: '5%',
  },
  aboutIcon: {
    width: (wp * 15) / 100,
    height: (wp * 15) / 100,
  },
  infoIconText: {
    color: Colors.white,
    fontSize: ResponsiveFont(28),
    fontFamily: Fonts.Bold,
     textAlign:'left'
  },
  appTitle: {
    fontSize: ResponsiveFont(28),
    fontFamily: Fonts.Bold,
    color: Colors.primary,
    marginTop: '2%',
     textAlign:'left'
  },
  appTitleDot: {
    color: Colors.red,
  },
  appSubTitle: {
    // fontStyle: 'italic',
    fontFamily: 'cursive',
    color: Colors.blue,
    fontSize: ResponsiveFont(26),
    marginBottom: '5%',
    textAlign: 'right',
    width: (wp * 30) / 100,
     textAlign:'left'
  },
  descriptionText: {
    fontSize: ResponsiveFont(13),
    color: Colors.gray,
    marginBottom: '5%',
     textAlign:'left'
  },
  part2: {
    width: '90%',
    flex: 7.5,
  },
  part1: {
    alignItems: 'center',
  },
  faqTitle: {
    width: '90%',
    marginTop: '5%',
    marginBottom: '3%',
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(16),
    color: Colors.black,
     textAlign:'left'
  },
  faqQuestion: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(18),
    color: Colors.black,
    marginHorizontal: wp * 4 / 100,
     textAlign:'left'
  },
  content: {
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(14),
    color: Colors.light_black,
    marginHorizontal: wp * 4 / 100,
     textAlign:'left'
  },
  faqAnswer: {
    fontSize: ResponsiveFont(12),
    color: Colors.gray,
    marginTop: '1%',
     textAlign:'left'
  },
  questionMarkIcon: {
    width: (wp * 6) / 100,
    height: (wp * 6) / 100,
    marginRight: (wp * 3) / 100,
    resizeMode: 'contain',
  },
  plusminusIconStyle: {
    width: (wp * 4.5) / 100,
    height: (wp * 4.5) / 100,
    resizeMode: 'contain',
  },
  NoDataFoundContainer: {
    paddingVertical: '45%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  NoDataFound: {
    width: (wp * 40) / 100,
    height: (wp * 40) / 100,
    resizeMode: 'contain',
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
     textAlign:'left'
  },
  whiteCard: {
    flex: 1,
    width: '100%',
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
    backgroundColor: "#fff",
  },

});
