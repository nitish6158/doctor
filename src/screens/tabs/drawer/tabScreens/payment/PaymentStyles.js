import {
  WindowWidth as wp,
  Colors,
  ResponsiveFont,
  Fonts,
} from '../../../../../assets';
import { StyleSheet } from 'react-native';

export const PaymentStyles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  NoDataFoundContainer: {
    paddingVertical: '45%',
    alignItems: 'center',
    justifyContent: 'center'
  },
  NoDataFound: {
    width: wp * 40 / 100,
    height: wp * 40 / 100,
    resizeMode: 'contain'
  },
  // Top header section
  topView: {
    flex: 1.5,
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
  },
  tabNameContainer: {
    width: '65%',
    alignItems: 'flex-start',
  },
  tabNameContainer1: {
    width: '35%',
    alignItems: 'flex-start',
  },
  bottomView: {
    flex: 8.5,
  },
  tabSwitchContainer: {
    width: '90%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: (wp * 4) / 100,
    marginTop: (wp * 4) / 100,
    alignSelf: 'center',
    padding: (wp * 1) / 100,
    borderWidth: 1,
    borderColor: Colors.blue,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabBtn: {
    width: '33%',
    paddingVertical: (wp * 2.5) / 100,
    alignItems: 'center',
    borderRadius: (wp * 3) / 100,
  },
  activeTab: {
    backgroundColor: Colors.blue,
  },
  tabText: {
    fontSize: ResponsiveFont(14),
    color: Colors.black,
    fontFamily: Fonts.SemiBold,
  },
  activeTabText: {
    color: Colors.white,
    fontFamily: Fonts.Bold,
  },

  // Dropdown
  dropdownContainer: {
    width: '90%',
    alignSelf: 'center',
    marginTop: (wp * 4) / 100,
  },
  dropdownLabel: {
    fontFamily: Fonts.SemiBold,
    fontSize: ResponsiveFont(13),
    marginBottom: (wp * 1) / 100,
    color: Colors.black,
  },
  dropdown: {
    borderWidth: 0.5,
    borderColor: Colors.blue,
    borderRadius: (wp * 2) / 100,
    paddingVertical: (wp * 2) / 100,
    paddingHorizontal: (wp * 3) / 100,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  dropdownText: {
    fontSize: ResponsiveFont(14),
    color: Colors.black,
  },

  // Balance Card
  balanceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginTop: '2%',
    width: '90%',
    alignSelf: 'center',
    borderRadius: (wp * 2.5) / 100,
    paddingVertical: (wp * 3) / 100,
    paddingHorizontal: (wp * 4) / 100,
    borderWidth: 1,
    borderColor: Colors.light_gray4,
  },
  balanceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  walletIcon: {
    width: (wp * 11) / 100,
    height: (wp * 11) / 100,
    resizeMode: 'contain',
    marginRight: (wp * 2) / 100,
  },
  balanceText: {
    fontSize: ResponsiveFont(18),
    fontFamily: Fonts.Bold,
  },
  balanceLabel: {
    fontSize: ResponsiveFont(12),
    fontFamily: Fonts.Regular,
    color: Colors.light_black,
  },
  addBalanceBtn: {
    backgroundColor: Colors.blue,
    paddingHorizontal: (wp * 4) / 100,
    paddingVertical: (wp * 1.5) / 100,
    borderRadius: (wp * 2) / 100,
  },
  addBalanceText: {
    fontSize: ResponsiveFont(12),
    fontFamily: Fonts.Medium,
    color: Colors.white,
  },

  // Transaction List
  transactionList: {
    width: '90%',
    alignSelf: 'center',
    marginTop: (wp * 5) / 100,
    flex: 1,
  },
  transactionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterIcon: {
    width: (wp * 8) / 100,
    height: (wp * 8) / 100,
  },
  transactionHeader: {
    fontSize: ResponsiveFont(16),
    fontFamily: Fonts.Bold,
    color: Colors.black,
    marginBottom: (wp * 2) / 100,
  },
  transactionIcon: {
    width: (wp * 8) / 100,
    height: (wp * 8) / 100,
    resizeMode: 'contain',
    marginRight: (wp * 4) / 100,
  },
  arrowRight: {
    width: (wp * 4) / 100,
    height: (wp * 4) / 100,
    resizeMode: 'contain'
  },
  transactionTextContainer: {
    justifyContent: 'center',
  },
  transactionAmount: {
    fontSize: ResponsiveFont(14),
    fontFamily: Fonts.SemiBold,
  },
  transactionDate: {
    fontSize: ResponsiveFont(12),
    color: Colors.grey,
    fontFamily: Fonts.Regular,
    marginTop: 2,
    textAlign: 'left',
  },
  ListingCard: {
    width: '100%',
    borderWidth: 0.5,
    borderColor: Colors.gray
  },
  transactionItem: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: '2%',
  },
  transactionItem3: {
    width: '85%',
    marginLeft: '2%',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '90%'
  },
  icon_dropdown: {
    width: wp * 4 / 100,
    height: wp * 4 / 100,
    resizeMode: 'contain'
  },
  container: { flex: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
  },
  modalBtn: {
    backgroundColor: '#0f4fa3',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalBtnText: {
    color: 'white',
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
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
  clinicCard: {
    width: wp * 90 / 100,
    alignSelf: 'center',
    marginVertical: '2%',
    borderRadius: wp * 5 / 100,
    borderWidth: 0.5,
    borderColor: Colors.blue,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  feesArea: {
    width: '30%',
    alignItems: 'flex-end',
  },
  feesHolder: {
    paddingVertical: '7%',
    borderBottomLeftRadius: wp * 5 / 100,
    borderTopRightRadius: wp * 3 / 100,
    backgroundColor: Colors.lightblue3,
    width: '60%',
    alignItems: 'center',
  },
  cardContent: {
    paddingHorizontal: wp * 5 / 100,
    paddingVertical: wp * 1 / 100,
    width: '70%'
  },
  contentHeader: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(14),
    color: Colors.black,
  },
  clinicValue: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(17),
    color: Colors.black,
  },
  contentValue: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(17),
    color: Colors.black,
  },
  feesValue: {
    fontFamily: Fonts.Bold,
    fontSize: ResponsiveFont(17),
    color: Colors.blue,
  },
});
