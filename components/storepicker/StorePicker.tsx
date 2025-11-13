import { Ionicons } from "@expo/vector-icons";
import React, { useState, useEffect, useCallback } from "react";
import { 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  TextInput, 
  FlatList, 
  ActivityIndicator,
  Alert 
} from "react-native";
import storeService, { type Store } from "../../services/storeService";

interface StorePickerProps {
  selectedStore: string | null;
  onStoreChange: (storeId: string | null, storeName?: string) => void;
  userPhone?: string;
  placeholder?: string;
}

export default function StorePicker({
  selectedStore,
  onStoreChange,
  userPhone,
  placeholder = "Chọn cửa hàng"
}: StorePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [stores, setStores] = useState<Store[]>([]);
  const [filteredStores, setFilteredStores] = useState<Store[]>([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [maxVisibleItems] = useState(3); // Giới hạn hiển thị 3 items ban đầu

  // Load stores khi component mount
  useEffect(() => {
    if (userPhone) {
      loadStores();
    }
  }, [userPhone]);

  // Filter stores khi searchText thay đổi
  useEffect(() => {
    if (searchText.trim() === "") {
      setFilteredStores(stores);
    } else {
      const filtered = stores.filter(store =>
        store.storeName.toLowerCase().includes(searchText.toLowerCase()) ||
        (store.address && store.address.toLowerCase().includes(searchText.toLowerCase()))
      );
      setFilteredStores(filtered);
    }
  }, [searchText, stores]);

  const loadStores = useCallback(async () => {
    if (!userPhone) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await storeService.getStoresByCustomerPhone({ phone: userPhone });
      
      if (response.success && response.data) {
        const storeList = response.data.items || [];
        setStores(storeList);
        setFilteredStores(storeList);
      } else {
        setError(response.message || "Không thể tải danh sách cửa hàng");
        setStores([]);
        setFilteredStores([]);
      }
    } catch (err) {
      console.error('Error loading stores:', err);
      setError("Có lỗi xảy ra khi tải dữ liệu");
      setStores([]);
      setFilteredStores([]);
    } finally {
      setLoading(false);
    }
  }, [userPhone]);

  const handleStoreSelect = (store: Store) => {
    onStoreChange(store._id, store.storeName);
    setIsOpen(false);
    setSearchText("");
    setShowAll(false);
  };

  const handleShowMore = () => {
    setShowAll(true);
  };

  const handleShowLess = () => {
    setShowAll(false);
  };

  const handleClearSelection = () => {
    onStoreChange(null);
    setSearchText("");
  };

  const getSelectedStoreName = () => {
    if (!selectedStore) return placeholder;
    const store = stores.find(s => s._id === selectedStore);
    return store?.storeName || placeholder;
  };

  const renderStoreItem = ({ item }: { item: Store }) => (
    <TouchableOpacity
      style={styles.storeItem}
      onPress={() => handleStoreSelect(item)}
    >
      <View style={styles.storeInfo}>
        <Text style={styles.storeName}>{item.storeName}</Text>
        {item.address && (
          <Text style={styles.storeAddress}>{item.address}</Text>
        )}
      </View>
      {selectedStore === item._id && (
        <Ionicons name="checkmark" size={20} color="#007AFF" />
      )}
    </TouchableOpacity>
  );

  const renderShowMoreButton = () => {
    const remainingCount = filteredStores.length - maxVisibleItems;
    return (
      <TouchableOpacity
        style={styles.showMoreButton}
        onPress={handleShowMore}
      >
        <Text style={styles.showMoreText}>
          Xem thêm {remainingCount} cửa hàng
        </Text>
        <Ionicons name="chevron-down" size={16} color="#007AFF" />
      </TouchableOpacity>
    );
  };

  const renderShowLessButton = () => (
    <TouchableOpacity
      style={styles.showLessButton}
      onPress={handleShowLess}
    >
      <Text style={styles.showLessText}>
        Thu gọn
      </Text>
      <Ionicons name="chevron-up" size={16} color="#007AFF" />
    </TouchableOpacity>
  );

  const getDisplayStores = () => {
    if (showAll || filteredStores.length <= maxVisibleItems) {
      return filteredStores;
    }
    return filteredStores.slice(0, maxVisibleItems);
  };

  return (
    <View style={styles.container}>
      {/* Selected Store Display */}
      <TouchableOpacity
        style={styles.selectedStoreContainer}
        onPress={() => setIsOpen(!isOpen)}
      >
        <View style={styles.selectedStoreContent}>
          <Ionicons name="storefront-outline" size={20} color="#007AFF" />
          <Text style={[
            styles.selectedStoreText,
            !selectedStore && styles.placeholderText
          ]}>
            {getSelectedStoreName()}
          </Text>
        </View>
        <Ionicons 
          name={isOpen ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#86868b" 
        />
      </TouchableOpacity>

      {/* Clear Selection Button */}
      {selectedStore && (
        <TouchableOpacity
          style={styles.clearButton}
          onPress={handleClearSelection}
        >
          <Ionicons name="close-circle" size={20} color="#FF3B30" />
        </TouchableOpacity>
      )}

      {/* Dropdown */}
      {isOpen && (
        <View style={styles.dropdown}>
          {/* Search Input */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#86868b" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Tìm cửa hàng..."
              value={searchText}
              onChangeText={setSearchText}
              placeholderTextColor="#86868b"
            />
            {searchText.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchText("")}
                style={styles.clearSearchButton}
              >
                <Ionicons name="close" size={16} color="#86868b" />
              </TouchableOpacity>
            )}
          </View>

          {/* Store List */}
          <View style={styles.storeListContainer}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#007AFF" />
                <Text style={styles.loadingText}>Đang tải cửa hàng...</Text>
              </View>
            ) : error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={loadStores} style={styles.retryButton}>
                  <Text style={styles.retryText}>Thử lại</Text>
                </TouchableOpacity>
              </View>
            ) : filteredStores.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {searchText ? "Không tìm thấy cửa hàng" : "Không có cửa hàng nào"}
                </Text>
              </View>
            ) : (
              <View style={styles.storeListContainer}>
                <FlatList
                  data={getDisplayStores()}
                  keyExtractor={(item) => item._id}
                  renderItem={renderStoreItem}
                  style={styles.storeList}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                />
                
                {/* Show More/Less Buttons */}
                {filteredStores.length > maxVisibleItems && (
                  <View style={styles.showMoreContainer}>
                    {!showAll ? renderShowMoreButton() : renderShowLessButton()}
                  </View>
                )}
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 1000,
  },
  selectedStoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 50,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  selectedStoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedStoreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1d1d1f',
    marginLeft: 8,
  },
  placeholderText: {
    color: '#86868b',
  },
  clearButton: {
    position: 'absolute',
    right: 50,
    top: 15,
    zIndex: 1001,
  },
  dropdown: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
    zIndex: 1002,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1d1d1f',
    paddingVertical: 4,
  },
  clearSearchButton: {
    padding: 4,
  },
  storeListContainer: {
    maxHeight: 200,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#86868b',
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 8,
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#86868b',
    textAlign: 'center',
  },
  storeList: {
    maxHeight: 150, // Giảm chiều cao để có chỗ cho nút "xem thêm"
  },
  storeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  storeInfo: {
    flex: 1,
  },
  storeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1d1d1f',
    marginBottom: 2,
  },
  storeAddress: {
    fontSize: 14,
    color: '#86868b',
  },
  showMoreContainer: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
    backgroundColor: 'rgba(0, 122, 255, 0.05)',
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginRight: 4,
  },
  showLessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  showLessText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    marginRight: 4,
  },
});
