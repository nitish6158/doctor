import {
  WindowWidth as wp,
  Colors,
  ResponsiveFont,
  Fonts,
} from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const PolicyStyles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  bottomView: {
    flex: 8.5,
    width: '100%',
    alignItems: 'center',
  },
  faqQuestion: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(18),
    color: Colors.black,
    textAlign:"left"
  },
  content: {
    fontFamily: Fonts.Regular,
    fontSize: ResponsiveFont(14),
    color: Colors.light_black,
    textAlign:"left"
  },
  card: {
    width: wp * 90 / 100,
    marginVertical: '2%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  header: {
    flex: 1,
  },
  header5: {
    position: 'relative',
    justifyContent: 'center',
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
  dropIcon: {
    width: wp * 3.5 / 100,
    height: wp * 3.5 / 100,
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
  contentContainerStyle: {
    width: '100%',
    paddingBottom: 100,
    marginVertical: 25,
  },
});
